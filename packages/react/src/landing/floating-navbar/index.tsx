"use client";

import * as React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface FloatingNavbarItem {
  label: string;
  href: string;
  /** Optional icon shown before the label. Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
}

export interface FloatingNavbarProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "children"> {
  /** Navigation links. */
  items: FloatingNavbarItem[];
  /** Brand slot, shown at the start of the pill. */
  logo?: React.ReactNode;
  /** Call-to-action slot, shown at the end of the pill and in the mobile sheet. */
  cta?: React.ReactNode;
  /** Hide on scroll down, reappear on scroll up. @default true */
  hideOnScroll?: boolean;
  /** Style of the active-link indicator. @default "pill" */
  activeIndicator?: "pill" | "underline";
  /** Href of the active link. When omitted it follows `location` (path + hash) and clicks. */
  activeHref?: string;
}

const linkBase =
  "relative isolate inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true">
      <path d={open ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} />
    </svg>
  );
}

export function FloatingNavbar({
  items,
  logo,
  cta,
  hideOnScroll = true,
  activeIndicator = "pill",
  activeHref,
  className,
  onFocus,
  ...props
}: FloatingNavbarProps) {
  const id = React.useId();
  const reducedMotion = useReducedMotion();
  const navRef = React.useRef<HTMLElement>(null);
  const [hidden, setHidden] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [current, setCurrent] = React.useState<string | undefined>(activeHref);
  const hrefKey = items.map((i) => i.href).join("|");

  // Active link: controlled via `activeHref`, otherwise follows the URL.
  React.useEffect(() => {
    if (activeHref !== undefined) {
      setCurrent(activeHref);
      return;
    }
    const read = () => {
      const { pathname, hash } = window.location;
      setCurrent(hrefKey.split("|").find((h) => h === pathname + hash || h === hash || h === pathname));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [activeHref, hrefKey]);

  // Hide on scroll down, show on scroll up. Never hides while the menu is open or focus is inside.
  React.useEffect(() => {
    if (!hideOnScroll || open) {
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
        if (Math.abs(delta) < 4) return;
        last = y;
        setHidden(delta > 0 && y > 80 && !navRef.current?.contains(document.activeElement));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [hideOnScroll, open]);

  // Close the sheet when the viewport grows to the desktop layout.
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const onChange = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const fade = reducedMotion ? reduced : { duration: duration.base, ease: ease.standard };
  const indicatorTransition = reducedMotion ? { duration: 0 } : spring.snappy;

  return (
    <motion.div
      className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4"
      initial={false}
      animate={reducedMotion ? { opacity: hidden ? 0 : 1 } : { y: hidden ? "-160%" : 0 }}
      transition={reducedMotion ? reduced : spring.snappy}
    >
      <nav
        ref={navRef}
        aria-label="Main"
        onFocus={(e) => {
          onFocus?.(e);
          setHidden(false);
        }}
        className={cn(
          "pointer-events-auto flex w-fit max-w-full items-center gap-1 rounded-full border border-border bg-background/80 p-1.5 text-foreground shadow-sm backdrop-blur-md",
          className,
        )}
        {...props}
      >
        {logo ? <div className="ps-3 pe-2">{logo}</div> : null}

        <ul className="hidden items-center gap-0.5 md:flex">
          {items.map((item) => {
            const active = item.href === current;
            return (
              <li key={item.href}>
                <a href={item.href} aria-current={active ? "page" : undefined} onClick={() => setCurrent(item.href)} className={linkBase}>
                  {active && activeIndicator === "pill" ? (
                    <motion.span layoutId={`${id}-pill`} transition={indicatorTransition} aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-muted" />
                  ) : null}
                  {item.icon ? <span aria-hidden="true" className="inline-flex size-4 items-center justify-center">{item.icon}</span> : null}
                  {item.label}
                  {active && activeIndicator === "underline" ? (
                    <motion.span layoutId={`${id}-line`} transition={indicatorTransition} aria-hidden="true" className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-primary" />
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>

        {cta ? <div className="hidden ps-1 md:block">{cta}</div> : null}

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
                    className="fixed inset-0 z-40 bg-background/60"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={fade}
                  />
                </Dialog.Overlay>
                <Dialog.Content asChild forceMount aria-describedby={undefined}>
                  <motion.div
                    className="fixed inset-x-4 top-20 z-[60] mx-auto max-w-sm rounded-[var(--radius)] border border-border bg-card p-2 text-card-foreground shadow-lg focus-visible:outline-none"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal }}
                    animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal }}
                    transition={reducedMotion ? reduced : spring.gentle}
                  >
                    <Dialog.Title className="sr-only">Menu</Dialog.Title>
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
                            onClick={() => {
                              setCurrent(item.href);
                              setOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-lg px-3 py-3 text-base font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                          >
                            {item.icon ? <span aria-hidden="true" className="inline-flex size-4 items-center justify-center">{item.icon}</span> : null}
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
      </nav>
    </motion.div>
  );
}
