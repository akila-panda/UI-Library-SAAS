"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";
import { useFinePointer, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";

export interface FloatingNavbarItem {
  label: string;
  href: string;
  /** Icon shown before the label (pill) or as the whole item (dock). Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
}

export interface FloatingNavbarProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "children"> {
  /** Navigation links. */
  items: FloatingNavbarItem[];
  /** Brand slot, shown at the start of the bar. */
  logo?: React.ReactNode;
  /** Call-to-action slot, shown at the end of the bar and in the mobile sheet. */
  cta?: React.ReactNode;
  /** Hide on scroll down (after 100px), reappear on scroll up. Never hides while focus is inside. @default true */
  hideOnScroll?: boolean;
  /** Style of the active-link indicator (pill variant). @default "pill" */
  activeIndicator?: "pill" | "underline";
  /** Href of the active link. When omitted it follows scroll-spy, `location` (path + hash) and clicks. */
  activeHref?: string;
  /** `pill`: text links with a sliding pill and a mobile sheet. `dock`: icon bar with magnification on fine pointers. @default "pill" */
  variant?: "pill" | "dock";
  /** Follow in-page `#anchor` sections while scrolling. Ignored when `activeHref` is set. @default true */
  scrollSpy?: boolean;
  /** Most items shown in the bar. With more items, the extras collapse into a "More" popover. @default 6 */
  maxInline?: number;
  /** Where the bar sits. @default "top" */
  position?: "top" | "bottom";
  /** Distance from the screen edge in px (safe-area inset is added). @default 16 */
  offset?: number;
  /** Change this on route changes to close the mobile sheet (hash and history changes close it on their own). */
  routeKey?: string;
}

/** Put on every anchor target so it never lands under the bar. `--navbar-offset` is set by the (top) navbar. */
export const navbarAnchor = "scroll-mt-[var(--navbar-offset,5rem)]";

const HIDE_AFTER = 100; // px scrolled before hide-on-scroll-down can start
const HIDE_DELTA = 4; // px: scroll jitter below this is ignored
const COMPACT_SCALE = 0.94;
const SPY_BAND = "-40% 0px -59% 0px"; // a 1%-tall line at 40% of the viewport
const SPY_LOCK_MS = 800; // after a click, scroll-spy waits for the smooth scroll to land
const DOCK_RANGE = 110; // px from the pointer where magnification fades out
const DOCK_SCALE = 1.5;
const ANCHOR_GAP = 8; // px between the bar and an anchored section
const PULSE_TIMES = [0, 0.3, 1];
const MENU_QUERY = "(min-width: 48rem)";

const pillLinkBase =
  "relative isolate inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const iconBox = "inline-flex size-4 items-center justify-center";

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true">
      <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
    </svg>
  );
}

function DotsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
      <circle cx="5" cy="12" r="1.6" />
      <circle cx="12" cy="12" r="1.6" />
      <circle cx="19" cy="12" r="1.6" />
    </svg>
  );
}

/** One IntersectionObserver over every `#anchor` target; reports the section crossing the 40% line. */
function useScrollSpy(hrefs: string[], enabled: boolean, onChange: (href: string) => void) {
  const callback = React.useRef(onChange);
  React.useEffect(() => {
    callback.current = onChange;
  });
  const key = hrefs.join("|");
  React.useEffect(() => {
    if (!enabled || typeof IntersectionObserver === "undefined") return;
    const targets = key
      .split("|")
      .filter((h) => h.length > 1 && h.startsWith("#"))
      .map((href) => ({ href, el: document.getElementById(decodeURIComponent(href.slice(1))) }))
      .filter((t): t is { href: string; el: HTMLElement } => t.el !== null);
    if (targets.length === 0) return;
    const hrefOf = new Map<Element, string>(targets.map((t) => [t.el, t.href]));
    const live = new Set<string>();
    const io = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          const href = hrefOf.get(record.target);
          if (!href) continue;
          if (record.isIntersecting) live.add(href);
          else live.delete(href);
        }
        const winner = [...targets].reverse().find((t) => live.has(t.href));
        if (winner) callback.current(winner.href);
      },
      { rootMargin: SPY_BAND, threshold: 0 },
    );
    targets.forEach((t) => io.observe(t.el));
    return () => io.disconnect();
  }, [enabled, key]);
}

interface DockLinkProps {
  item: FloatingNavbarItem;
  isCurrent: boolean;
  showPill: boolean;
  pulseKey: number | null;
  mouseX: MotionValue<number>;
  magnify: boolean;
  reducedMotion: boolean;
  layoutId: string;
  labelSide: "top" | "bottom";
  onNavigate: (href: string) => void;
  onHover: (href: string) => void;
}

function DockLink({ item, isCurrent, showPill, pulseKey, mouseX, magnify, reducedMotion, layoutId, labelSide, onNavigate, onHover }: DockLinkProps) {
  const ref = React.useRef<HTMLLIElement>(null);
  const offset = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return DOCK_RANGE;
    return Math.max(-DOCK_RANGE, Math.min(DOCK_RANGE, x - (box.left + box.width / 2)));
  });
  const target = useTransform(offset, [-DOCK_RANGE, 0, DOCK_RANGE], [1, DOCK_SCALE, 1]);
  const { visualDuration, bounce } = spring.gentle;
  const scale = useSpring(target, { visualDuration, bounce });

  return (
    <li ref={ref}>
      <a
        href={item.href}
        aria-label={item.label}
        aria-current={isCurrent ? "page" : undefined}
        onClick={() => onNavigate(item.href)}
        onPointerEnter={(e) => e.pointerType === "mouse" && onHover(item.href)}
        className="group relative isolate flex size-10 items-center justify-center rounded-xl text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {showPill ? (
          <motion.span
            layoutId={layoutId}
            data-ui-nb-pill=""
            transition={reducedMotion ? { duration: 0 } : spring.snappy}
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-xl bg-muted"
          />
        ) : null}
        {pulseKey !== null && isCurrent && !reducedMotion ? (
          <motion.span
            key={pulseKey}
            data-ui-nb-pulse=""
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: duration.slow, times: PULSE_TIMES }}
            className="pointer-events-none absolute inset-0 rounded-xl border border-ring/40"
          />
        ) : null}
        <motion.span data-ui-nb-dock-icon="" style={magnify ? { scale } : undefined} aria-hidden="true" className={cn(iconBox, "size-5 [&>svg]:size-full")}>
          {item.icon ?? <span className="text-sm font-semibold">{item.label.slice(0, 1)}</span>}
        </motion.span>
        <span
          aria-hidden="true"
          data-ui-nb-label=""
          className={cn(
            "pointer-events-none absolute start-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-card-foreground opacity-0 shadow-sm transition-opacity duration-(--duration-fast) group-hover:opacity-100 group-focus-visible:opacity-100",
            labelSide === "bottom" ? "top-full mt-2" : "bottom-full mb-2",
          )}
        >
          {item.label}
        </span>
      </a>
    </li>
  );
}

interface MoreMenuProps {
  items: FloatingNavbarItem[];
  current: string | undefined;
  iconOnly: boolean;
  side: "top" | "bottom";
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (href: string) => void;
  reducedMotion: boolean;
}

function MoreMenu({ items, current, iconOnly, side, open, onOpenChange, onNavigate, reducedMotion }: MoreMenuProps) {
  const active = items.some((i) => i.href === current);
  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <button
          type="button"
          aria-label={iconOnly ? "More" : undefined}
          data-active={active ? "true" : undefined}
          className={cn(
            "relative inline-flex items-center justify-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground data-[active=true]:text-foreground data-[state=open]:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            iconOnly ? "size-10 rounded-xl" : "rounded-full px-3.5 py-1.5",
          )}
        >
          {iconOnly ? <DotsIcon /> : "More"}
        </button>
      </Popover.Trigger>
      <AnimatePresence>
        {open ? (
          <Popover.Portal forceMount>
            <Popover.Content asChild forceMount side={side} sideOffset={10} collisionPadding={12} align="center">
              <motion.div
                className="z-[70] min-w-40 rounded-[var(--radius)] border border-border bg-card p-1.5 text-card-foreground shadow-lg focus-visible:outline-none"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: side === "bottom" ? -distance.reveal / 2 : distance.reveal / 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={reducedMotion ? reduced : { duration: duration.base, ease: ease.enter }}
              >
                <ul className="flex flex-col">
                  {items.map((item) => (
                    <li key={item.href}>
                      <a
                        href={item.href}
                        aria-current={item.href === current ? "page" : undefined}
                        onClick={() => onNavigate(item.href)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {item.icon ? (
                          <span aria-hidden="true" className={iconBox}>
                            {item.icon}
                          </span>
                        ) : null}
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        ) : null}
      </AnimatePresence>
    </Popover.Root>
  );
}

export function FloatingNavbar({
  items,
  logo,
  cta,
  hideOnScroll = true,
  activeIndicator = "pill",
  activeHref,
  variant = "pill",
  scrollSpy = true,
  maxInline = 6,
  position = "top",
  offset = 16,
  routeKey,
  className,
  onFocus,
  ...props
}: FloatingNavbarProps) {
  const id = React.useId();
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const dock = variant === "dock";
  const navRef = React.useRef<HTMLElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = React.useState(false);
  const [compact, setCompact] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const [current, setCurrent] = React.useState<string | undefined>(activeHref);
  const [pulse, setPulse] = React.useState<{ href: string; n: number } | null>(null);
  const [hovered, setHovered] = React.useState<string | null>(null);
  const [sheetEl, setSheetEl] = React.useState<HTMLElement | null>(null);
  const currentRef = React.useRef<string | undefined>(activeHref);
  const lockUntil = React.useRef(0);
  const leaveTimer = React.useRef(0);
  const mouseX = useMotionValue(Infinity);
  const hrefs = React.useMemo(() => items.map((i) => i.href), [items]);
  const hrefKey = hrefs.join("|");

  const inline = items.length > maxInline ? items.slice(0, Math.max(1, maxInline - 1)) : items;
  const overflow = items.length > maxInline ? items.slice(Math.max(1, maxInline - 1)) : [];

  /** Single place that changes the active link. A spy-driven change (not the first one) pulses the ring once. */
  const commit = React.useCallback((href: string | undefined, fromSpy = false) => {
    const previous = currentRef.current;
    if (fromSpy && previous === href) return;
    currentRef.current = href;
    setCurrent(href);
    setPulse((p) => (fromSpy && href && previous !== undefined ? { href, n: (p?.n ?? 0) + 1 } : null));
  }, []);

  const onNavigate = React.useCallback(
    (href: string) => {
      lockUntil.current = performance.now() + SPY_LOCK_MS;
      commit(href);
      setOpen(false);
      setMoreOpen(false);
    },
    [commit],
  );

  // Active link: controlled via `activeHref`, otherwise follows the URL.
  React.useEffect(() => {
    if (activeHref !== undefined) {
      commit(activeHref);
      return;
    }
    const read = () => {
      const { pathname, hash } = window.location;
      commit(hrefKey.split("|").find((h) => h === pathname + hash || h === hash || h === pathname));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [activeHref, hrefKey, commit]);

  // Scroll-spy for in-page anchors. aria-current follows it.
  useScrollSpy(hrefs, scrollSpy && activeHref === undefined, (href) => {
    if (performance.now() < lockUntil.current) return;
    commit(href, true);
  });

  // Compact mode: one IntersectionObserver on a 1px sentinel at the top of the document.
  React.useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const sentinel = document.createElement("div");
    sentinel.setAttribute("aria-hidden", "true");
    sentinel.setAttribute("data-ui-nb-sentinel", "");
    Object.assign(sentinel.style, { position: "absolute", top: "0", left: "0", width: "1px", height: "1px", opacity: "0", pointerEvents: "none" });
    document.body.appendChild(sentinel);
    const io = new IntersectionObserver((records) => setCompact(!records[records.length - 1].isIntersecting));
    io.observe(sentinel);
    return () => {
      io.disconnect();
      sentinel.remove();
    };
  }, []);

  // Hide on scroll down (after HIDE_AFTER px), show on scroll up. Only this listener reads scroll direction.
  React.useEffect(() => {
    if (!hideOnScroll || open || moreOpen) {
      setHidden(false);
      return;
    }
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const delta = y - last;
        if (Math.abs(delta) < HIDE_DELTA) return;
        last = y;
        if (navRef.current?.contains(document.activeElement)) {
          setHidden(false);
          return;
        }
        setHidden(delta > 0 && y > HIDE_AFTER);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [hideOnScroll, open, moreOpen]);

  // `--navbar-offset`: measured bar height + offset, so anchors (see `navbarAnchor`) never land under the bar.
  const { height } = useResizeObserver(measureRef);
  React.useEffect(() => {
    if (position !== "top" || !height) return;
    const root = document.documentElement;
    root.style.setProperty("--navbar-offset", `calc(${Math.round(height + offset + ANCHOR_GAP)}px + env(safe-area-inset-top, 0px))`);
    return () => {
      root.style.removeProperty("--navbar-offset");
    };
  }, [height, offset, position]);

  // Close the sheet on desktop layout, hash change and history navigation, or when `routeKey` changes.
  React.useEffect(() => {
    const mq = window.matchMedia(MENU_QUERY);
    const close = () => {
      setOpen(false);
      setMoreOpen(false);
    };
    const onMq = () => mq.matches && close();
    mq.addEventListener("change", onMq);
    window.addEventListener("hashchange", close);
    window.addEventListener("popstate", close);
    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("hashchange", close);
      window.removeEventListener("popstate", close);
    };
  }, []);
  React.useEffect(() => {
    setOpen(false);
    setMoreOpen(false);
  }, [routeKey]);

  // Inert page behind the open sheet.
  React.useEffect(() => {
    if (!open || !sheetEl) return;
    const host = sheetEl.closest("body > *");
    const inerted = Array.from(document.body.children).filter((el) => el !== host && !el.hasAttribute("inert") && el.tagName !== "SCRIPT");
    inerted.forEach((el) => el.setAttribute("inert", ""));
    return () => inerted.forEach((el) => el.removeAttribute("inert"));
  }, [open, sheetEl]);

  React.useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  const hover = React.useCallback((href: string) => {
    window.clearTimeout(leaveTimer.current);
    setHovered(href);
  }, []);
  const leave = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => setHovered(null), duration.base * 1000);
  };

  const fade = reducedMotion ? reduced : { duration: duration.base, ease: ease.standard };
  const indicatorTransition = reducedMotion ? { duration: 0 } : spring.snappy;
  const magnify = dock && finePointer && !reducedMotion;
  const pillTarget = hovered ?? current;
  const blur = compact && !open ? "on" : "off";
  const slide = position === "top" ? "-160%" : "160%";
  const margin = `calc(env(safe-area-inset-${position}, 0px) + ${offset}px)`;

  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 z-50 flex justify-center px-[max(1rem,env(safe-area-inset-left),env(safe-area-inset-right))]"
      style={position === "top" ? { top: margin } : { bottom: margin }}
      initial={false}
      animate={reducedMotion ? { opacity: hidden ? 0 : 1 } : { y: hidden ? slide : 0 }}
      transition={reducedMotion ? reduced : spring.snappy}
    >
      <motion.div
        ref={measureRef}
        className="max-w-full"
        style={{ originY: position === "top" ? 0 : 1 }}
        animate={{ scale: compact && !reducedMotion ? COMPACT_SCALE : 1 }}
        transition={reducedMotion ? { duration: 0 } : spring.snappy}
      >
        <nav
          ref={navRef}
          aria-label="Main"
          data-ui-nb=""
          data-variant={variant}
          data-compact={compact ? "true" : "false"}
          data-hidden={hidden ? "true" : "false"}
          data-blur={blur}
          onFocus={(e) => {
            onFocus?.(e);
            setHidden(false);
          }}
          className={cn(
            // Solid card surface with a hairline by default; glass only in compact mode and only where backdrop-filter is supported.
            "pointer-events-auto flex w-fit max-w-full items-center gap-1 border border-border bg-card/90 p-1.5 text-foreground shadow-sm data-[hidden=true]:pointer-events-none data-[blur=on]:supports-[backdrop-filter]:bg-card/70 data-[blur=on]:supports-[backdrop-filter]:backdrop-blur-sm",
            dock ? "gap-1.5 rounded-2xl" : "rounded-full",
            className,
          )}
          {...props}
        >
          {logo ? <div className="ps-3 pe-2">{logo}</div> : null}

          <ul
            className={cn("items-center", dock ? "flex gap-1.5" : "hidden gap-0.5 md:flex")}
            onPointerMove={(e) => {
              if (magnify && e.pointerType === "mouse") mouseX.set(e.clientX);
            }}
            onPointerLeave={() => {
              mouseX.set(Infinity);
              leave();
            }}
          >
            {inline.map((item) => {
              const isCurrent = item.href === current;
              const pulseKey = pulse && pulse.href === item.href ? pulse.n : null;
              if (dock) {
                return (
                  <DockLink
                    key={item.href}
                    item={item}
                    isCurrent={isCurrent}
                    showPill={item.href === pillTarget}
                    pulseKey={pulseKey}
                    mouseX={mouseX}
                    magnify={magnify}
                    reducedMotion={reducedMotion}
                    layoutId={`${id}-pill`}
                    labelSide={position === "top" ? "bottom" : "top"}
                    onNavigate={onNavigate}
                    onHover={hover}
                  />
                );
              }
              return (
                <li key={item.href}>
                  <a
                    href={item.href}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => onNavigate(item.href)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && hover(item.href)}
                    className={pillLinkBase}
                  >
                    {activeIndicator === "pill" && item.href === pillTarget ? (
                      <motion.span layoutId={`${id}-pill`} data-ui-nb-pill="" transition={indicatorTransition} aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-muted" />
                    ) : null}
                    {pulseKey !== null && isCurrent && !reducedMotion ? (
                      <motion.span
                        key={pulseKey}
                        data-ui-nb-pulse=""
                        aria-hidden="true"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: duration.slow, times: PULSE_TIMES }}
                        className="pointer-events-none absolute inset-0 rounded-full border border-ring/40"
                      />
                    ) : null}
                    {item.icon ? (
                      <span aria-hidden="true" className={iconBox}>
                        {item.icon}
                      </span>
                    ) : null}
                    {item.label}
                    {isCurrent && activeIndicator === "underline" ? (
                      <motion.span layoutId={`${id}-line`} transition={indicatorTransition} aria-hidden="true" className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                    ) : null}
                  </a>
                </li>
              );
            })}
            {overflow.length > 0 ? (
              <li>
                <MoreMenu
                  items={overflow}
                  current={current}
                  iconOnly={dock}
                  side={position === "top" ? "bottom" : "top"}
                  open={moreOpen}
                  onOpenChange={setMoreOpen}
                  onNavigate={onNavigate}
                  reducedMotion={reducedMotion}
                />
              </li>
            ) : null}
          </ul>

          {cta ? <div className={cn("ps-1", dock ? "block" : "hidden md:block")}>{cta}</div> : null}

          {dock ? null : (
            <Dialog.Root open={open} onOpenChange={setOpen}>
              <Dialog.Trigger asChild>
                <button
                  type="button"
                  aria-label={open ? "Close menu" : "Open menu"}
                  className="ms-auto inline-flex size-9 items-center justify-center rounded-full text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:hidden"
                >
                  <MenuIcon open={open} />
                </button>
              </Dialog.Trigger>
              <AnimatePresence>
                {open ? (
                  <Dialog.Portal forceMount>
                    <Dialog.Overlay asChild forceMount>
                      <motion.div
                        className="fixed inset-0 z-[60] bg-background/60"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={fade}
                      />
                    </Dialog.Overlay>
                    <Dialog.Content asChild forceMount aria-describedby={undefined}>
                      <motion.div
                        ref={setSheetEl}
                        className="fixed inset-x-4 top-[calc(env(safe-area-inset-top,0px)+5rem)] z-[70] mx-auto max-w-sm rounded-[var(--radius)] border border-border bg-card p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] text-card-foreground shadow-lg focus-visible:outline-none"
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal }}
                        animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal }}
                        transition={reducedMotion ? reduced : spring.gentle}
                      >
                        <div className="flex items-center justify-between ps-3 pe-1 pb-1">
                          <Dialog.Title className="text-xs font-medium text-muted-foreground">Menu</Dialog.Title>
                          <Dialog.Close
                            aria-label="Close menu"
                            className="inline-flex size-8 items-center justify-center rounded-full text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            <MenuIcon open />
                          </Dialog.Close>
                        </div>
                        <ul className="flex flex-col">
                          {items.map((item, i) => (
                            <motion.li
                              key={item.href}
                              initial={reducedMotion ? false : { opacity: 0, y: distance.reveal }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                            >
                              <a
                                href={item.href}
                                aria-current={item.href === current ? "page" : undefined}
                                onClick={() => onNavigate(item.href)}
                                className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                              >
                                {item.icon ? (
                                  <span aria-hidden="true" className={iconBox}>
                                    {item.icon}
                                  </span>
                                ) : null}
                                {item.label}
                              </a>
                            </motion.li>
                          ))}
                        </ul>
                        {cta ? <div className="mt-2 border-t border-border p-2 pt-3">{cta}</div> : null}
                      </motion.div>
                    </Dialog.Content>
                  </Dialog.Portal>
                ) : null}
              </AnimatePresence>
            </Dialog.Root>
          )}
        </nav>
      </motion.div>
    </motion.div>
  );
}
