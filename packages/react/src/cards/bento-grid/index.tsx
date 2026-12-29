"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import type { MotionValue, Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, useFinePointer, useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { distance, duration, ease, pace, reduced, spring, stagger } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

declare const process: { env: { NODE_ENV?: string } };

const surface = {
  default: "bg-card border border-border",
  glass: "bg-card/40 backdrop-blur-sm border border-border/60",
  outline: "bg-transparent border border-border",
} as const;

const gridColumns = {
  3: "@xl:grid-cols-2 @4xl:grid-cols-3",
  4: "@xl:grid-cols-2 @4xl:grid-cols-4",
} as const;

const colSpans = { 1: "", 2: "@xl:col-span-2", 3: "@xl:col-span-2 @4xl:col-span-3" } as const;
const rowSpans = { 1: "", 2: "@xl:row-span-2" } as const;

/** A 1px ring: the border-box minus the content-box of an element with 1px padding. */
const ringMask = "linear-gradient(var(--foreground) 0 0) content-box exclude, linear-gradient(var(--foreground) 0 0)";

type Variant = keyof typeof surface;

/**
 * Whole-grid looks. (JP) = Japanese-inspired.
 * - feature: gapped cards (default)
 * - hairline: no gaps, shared 1px keylines
 * - ma (JP): generous space, asymmetric, thin keylines, no lift
 * - washi (JP): paper grain, warm surface, soft entrances
 * - seigaiha (JP): a faint wave pattern surfaces around the pointer
 * - editorial (JP): tategaki spine labels, index numbers, top rules
 * - transit (JP): line-chip badges, bilingual stacked titles, one strong accent
 * - hanko (JP): monochrome restraint with a single red seal on the anchor card
 */
export type BentoLook = "feature" | "hairline" | "ma" | "washi" | "seigaiha" | "editorial" | "transit" | "hanko";

const gridLook: Record<BentoLook, string> = {
  feature: "gap-4",
  hairline: "gap-px rounded-[var(--radius)] overflow-hidden bg-border border border-border",
  ma: "gap-8 @4xl:gap-12",
  washi: "gap-5",
  seigaiha: "gap-4",
  editorial: "gap-x-6 gap-y-10",
  transit: "gap-3",
  hanko: "gap-6",
};

const cardLook: Record<BentoLook, string> = {
  feature: "",
  hairline: "!rounded-none !border-0 !bg-background",
  ma: "!rounded-none !bg-transparent !border-0 !border-t !border-border p-0 pt-6",
  washi: "!bg-[color-mix(in_oklch,var(--card)_92%,var(--chart-4))] !border-border/50",
  seigaiha: "",
  editorial: "!rounded-none !bg-transparent !border-0 !border-t-2 !border-foreground !px-0",
  transit: "!rounded-md",
  hanko: "!bg-transparent !border-border/70",
};

/* Seigaiha: overlapping concentric arcs drawn in a small SVG tile (original geometry). */
const SEIGAIHA = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20' viewBox='0 0 40 20'%3E%3Cg fill='none' stroke='white' stroke-width='0.8'%3E%3Cpath d='M0 20a20 20 0 0 1 40 0M6 20a14 14 0 0 1 28 0M12 20a8 8 0 0 1 16 0M-20 10a20 20 0 0 1 40 0M20 10a20 20 0 0 1 40 0M-14 10a14 14 0 0 1 28 0M26 10a14 14 0 0 1 28 0M-8 10a8 8 0 0 1 16 0M32 10a8 8 0 0 1 16 0'/%3E%3C/g%3E%3C/svg%3E")`;
const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const LookContext = React.createContext<BentoLook>("feature");

interface SortState {
  sortable: boolean;
  order: React.Key[];
  grabbed: React.Key | null;
  setGrabbed: (k: React.Key | null) => void;
  move: (k: React.Key, to: number) => void;
  columns: number;
  announce: (msg: string) => void;
}
const SortContext = React.createContext<SortState | null>(null);
const KeyContext = React.createContext<React.Key>("");

interface Spotlight {
  x: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
}

const VariantContext = React.createContext<Variant>("default");
const IndexContext = React.createContext(0);
const SpotlightContext = React.createContext<Spotlight | null>(null);
const LiveContext = React.createContext(false);

/**
 * For components placed in a card's `background`: `true` while the card is on screen, the tab is
 * visible and motion is allowed. Always `false` on the server and on the first client render.
 */
export function useBentoLive(): boolean {
  return React.useContext(LiveContext);
}

/** Development aid: replays CSS grid auto-placement and reports empty cells. */
function countHoles(grid: HTMLElement): number {
  const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
  if (columns < 2) return 0;
  const filled: boolean[][] = [];
  let row = 0;
  let col = 0;
  let area = 0;
  for (const child of Array.from(grid.children)) {
    const style = getComputedStyle(child);
    const span = (value: string) => Number(/span (\d+)/.exec(value)?.[1] ?? 1);
    const w = Math.min(columns, span(`${style.gridColumnStart} ${style.gridColumnEnd}`));
    const h = span(`${style.gridRowStart} ${style.gridRowEnd}`);
    const fits = () =>
      col + w <= columns &&
      Array.from({ length: h }, (_, r) => r).every((r) =>
        Array.from({ length: w }, (_, c) => c).every((c) => !filled[row + r]?.[col + c]),
      );
    while (!fits()) {
      col += 1;
      if (col + w > columns) {
        col = 0;
        row += 1;
      }
    }
    for (let r = 0; r < h; r++) {
      filled[row + r] ??= [];
      for (let c = 0; c < w; c++) filled[row + r][col + c] = true;
    }
    area += w * h;
    col += w;
  }
  return filled.length * columns - area;
}

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Default surface style for every card. */
  variant?: Variant;
  /** Columns at the widest container size. @default 3 */
  columns?: 3 | 4;
  /** One shared light that glides between card borders. @default false */
  spotlight?: boolean;
  /** Whole-grid look, including Japanese-inspired ones. @default "feature" */
  look?: BentoLook;
  /** Let people reorder cards by dragging the handle, or with Space + arrow keys. Children need stable keys. */
  sortable?: boolean;
  /** Called with the new order of child keys after a move. */
  onReorder?: (keys: string[]) => void;
}

export function BentoGrid({
  variant = "default",
  columns = 3,
  spotlight = false,
  look = "feature",
  sortable = false,
  onReorder,
  className,
  children,
  onPointerMove,
  onPointerDown,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: BentoGridProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  // The light mounts after hydration: the reduced-motion preference is unknown on the server.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const enabled = spotlight && mounted && !prefersReduced;

  // Sorting: the grid owns the order of child keys.
  const list = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement[];
  const keyOf = (c: React.ReactElement, i: number) => (c.key ?? `i${i}`) as React.Key;
  const [order, setOrder] = React.useState<React.Key[]>(() => list.map(keyOf));
  const [grabbed, setGrabbed] = React.useState<React.Key | null>(null);
  const [message, setMessage] = React.useState("");
  const keysNow = list.map(keyOf).join("|");
  React.useEffect(() => {
    const now = keysNow.split("|");
    setOrder((o) => [...o.filter((k) => now.includes(String(k))), ...now.filter((k) => !o.map(String).includes(k))]);
  }, [keysNow]);
  const sort: SortState | null = sortable
    ? {
        sortable,
        order,
        grabbed,
        setGrabbed,
        columns: ref.current ? getComputedStyle(ref.current).gridTemplateColumns.split(" ").length : 1,
        announce: setMessage,
        move: (k, to) => {
          const from = order.indexOf(k);
          const t = Math.max(0, Math.min(order.length - 1, to));
          if (from < 0 || from === t) return;
          const next = [...order];
          next.splice(from, 1);
          next.splice(t, 0, k);
          setOrder(next);
          // Children.toArray prefixes keys with ".$"; report the keys the caller wrote.
          onReorder?.(next.map((x) => String(x).replace(/^\.\$/, "")));
        },
      }
    : null;
  const ordered = sortable ? order.map((k) => list.find((c, i) => String(keyOf(c, i)) === String(k))).filter(Boolean) as React.ReactElement[] : list;

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, spring.gentle);
  const y = useSpring(targetY, spring.gentle);
  const opacity = useMotionValue(0);
  const lit = React.useRef(false);
  const light = React.useMemo(() => ({ x, y, opacity }), [x, y, opacity]);

  const show = (clientX: number, clientY: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    targetX.set(px);
    targetY.set(py);
    if (!lit.current) {
      // First appearance: start at the target instead of flying in from the corner.
      targetX.jump(px);
      targetY.jump(py);
      x.jump(px);
      y.jump(py);
      lit.current = true;
      animate(opacity, 1, { duration: duration.base, ease: ease.enter });
    }
  };

  const showOn = (target: EventTarget) => {
    const card = (target as Element).closest("[data-bento-card]");
    if (!card) return;
    const r = card.getBoundingClientRect();
    show(r.left + r.width / 2, r.top);
  };

  const hide = () => {
    lit.current = false;
    animate(opacity, 0, { duration: duration.base, ease: ease.exit });
  };

  React.useEffect(() => {
    const el = ref.current;
    if (process.env.NODE_ENV === "production" || !el || typeof ResizeObserver === "undefined") return;
    let last = 0;
    const ro = new ResizeObserver(() => {
      const holes = countHoles(el);
      if (holes && holes !== last) {
        console.warn(`BentoGrid: the card spans leave ${holes} empty cell(s) at this width.`);
      }
      last = holes;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [children, columns]);

  return (
    <VariantContext.Provider value={variant}>
      <LookContext.Provider value={look}>
      <SortContext.Provider value={sort}>
      <SpotlightContext.Provider value={enabled ? light : null}>
        <div className="@container w-full" data-look={look}>
          <div
            ref={ref}
            data-bento-grid
            className={cn("relative grid auto-rows-[minmax(14rem,auto)] grid-flow-dense grid-cols-1", gridLook[look], gridColumns[columns], className)}
            onPointerMove={(e) => {
              onPointerMove?.(e);
              if (enabled && finePointer && e.pointerType !== "touch") show(e.clientX, e.clientY);
            }}
            onPointerDown={(e) => {
              onPointerDown?.(e);
              if (enabled && e.pointerType === "touch") showOn(e.target);
            }}
            onPointerLeave={(e) => {
              onPointerLeave?.(e);
              if (enabled && e.pointerType !== "touch" && !e.currentTarget.contains(document.activeElement)) hide();
            }}
            onFocus={(e) => {
              onFocus?.(e);
              if (enabled && e.target.matches(":focus-visible")) showOn(e.target);
            }}
            onBlur={(e) => {
              onBlur?.(e);
              if (enabled && !e.currentTarget.contains(e.relatedTarget)) hide();
            }}
            {...props}
          >
            <LayoutGroup>
              {ordered.map((child, i) => (
                <IndexContext.Provider key={child.key ?? `i${i}`} value={i}>
                  <KeyContext.Provider value={child.key ?? `i${i}`}>{child}</KeyContext.Provider>
                </IndexContext.Provider>
              ))}
            </LayoutGroup>
          </div>
          {sortable && (
            <p aria-live="assertive" className="sr-only">
              {message}
            </p>
          )}
        </div>
      </SpotlightContext.Provider>
      </SortContext.Provider>
      </LookContext.Provider>
    </VariantContext.Provider>
  );
}

function CardLight({ light, cardRef }: { light: Spotlight; cardRef: React.RefObject<HTMLDivElement | null> }) {
  // The blob is centred in the card, then translated by the distance to the shared light.
  const x = useTransform(light.x, (v) => {
    const el = cardRef.current;
    return el ? v - (el.offsetLeft + el.offsetWidth / 2) : 0;
  });
  const y = useTransform(light.y, (v) => {
    const el = cardRef.current;
    return el ? v - (el.offsetTop + el.offsetHeight / 2) : 0;
  });
  return (
    <motion.div
      aria-hidden="true"
      data-bento-light
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden rounded-[var(--radius)] p-px"
      style={{ opacity: light.opacity, mask: ringMask }}
    >
      <motion.div
        className="size-80 shrink-0 rounded-full bg-[radial-gradient(closest-side,var(--ring),transparent)]"
        style={{ x, y }}
      />
    </motion.div>
  );
}

export interface BentoCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Card heading. */
  title: string;
  /** Supporting text. */
  description: string;
  /** Icon shown above the title. */
  icon?: React.ReactNode;
  /** Decorative, non-interactive layer behind the content. CSS animations in it run only while the card is live. */
  background?: React.ReactNode;
  /** When set, the whole card renders as a link. */
  href?: string;
  /** Link label shown on hover/focus. */
  cta?: string;
  /** Columns spanned (wide containers). Defaults to 2 when `featured`. @default 1 */
  colSpan?: 1 | 2 | 3;
  /** Rows spanned (wide containers). Defaults to 2 when `featured`. @default 1 */
  rowSpan?: 1 | 2;
  /** Anchor card: 2 × 2 with a gradient hairline. Put it first. @default false */
  featured?: boolean;
  /** Surface style. Overrides the grid's variant. */
  variant?: Variant;
  /** Extra content: the card becomes a button that morphs into a detail panel (Esc or Close returns focus). */
  details?: React.ReactNode;
  /** Static stand-in for `background` under reduced motion (e.g. a still image). */
  poster?: React.ReactNode;
  /** Mount `background` only once the card first scrolls into view. @default true */
  lazy?: boolean;
  /** Corner index, e.g. "01" (editorial, transit). */
  index?: string;
  /** Vertical spine label (tategaki) for the editorial look. */
  spine?: string;
  /** Line chip for the transit look, e.g. { code: "G", color: "var(--chart-2)" }. */
  line?: { code: string; color?: string };
  /** Secondary title stacked above the title (bilingual or kicker). */
  kicker?: string;
  /** Red seal mark (hanko look); defaults to on for the featured card in that look. */
  seal?: boolean;
}

export function BentoCard({
  title,
  description,
  icon,
  background,
  href,
  cta = "Learn more",
  featured = false,
  colSpan = featured ? 2 : 1,
  rowSpan = featured ? 2 : 1,
  variant,
  details,
  poster,
  lazy = true,
  index: corner,
  spine,
  line,
  kicker,
  seal,
  className,
  ...props
}: BentoCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const look = React.useContext(LookContext);
  const sort = React.useContext(SortContext);
  const myKey = React.useContext(KeyContext);
  const tempo = useTempo();
  const [open, setOpen] = React.useState(false);
  const layoutId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const [pt, setPt] = React.useState<{ x: number; y: number } | null>(null);
  const gridVariant = React.useContext(VariantContext);
  const index = React.useContext(IndexContext);
  const light = React.useContext(SpotlightContext);
  const prefersReduced = usePrefersReducedMotion();
  const live = useActive(ref) && !prefersReduced;
  const seen = useInView(ref, { once: true, rootMargin: "0px 0px -10% 0px" });

  // Only cards that start below the fold are hidden and revealed, so nothing flashes on first paint.
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight) setArmed(true);
  }, []);

  const waiting = armed && !seen;
  const transition: Transition = waiting
    ? { duration: 0 }
    : prefersReduced
      ? { duration: reduced.duration, ease: reduced.ease }
      : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base };

  const Inner = (details ? "button" : href ? "a" : "div") as React.ElementType;
  const grabbed = sort?.grabbed === myKey;
  const position = sort ? sort.order.indexOf(myKey) : -1;
  const showSeal = seal ?? (look === "hanko" && featured);
  const mountBg = !lazy || seen || !armed;

  React.useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const onHandleKey = (e: React.KeyboardEvent) => {
    if (!sort) return;
    const total = sort.order.length;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (grabbed) {
        sort.setGrabbed(null);
        sort.announce(`${title} dropped at position ${position + 1} of ${total}.`);
      } else {
        sort.setGrabbed(myKey);
        sort.announce(`${title} picked up. Use arrow keys to move, Space to drop, Escape to cancel.`);
      }
      return;
    }
    if (!grabbed) return;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -sort.columns, ArrowDown: sort.columns }[e.key];
    if (e.key === "Escape") {
      sort.setGrabbed(null);
      sort.announce(`${title} dropped.`);
    } else if (step) {
      e.preventDefault();
      const to = Math.max(0, Math.min(total - 1, position + step));
      sort.move(myKey, to);
      sort.announce(`${title} moved to position ${to + 1} of ${total}.`);
    }
  };

  return (
    <motion.div
      ref={ref}
      layout={!prefersReduced}
      data-bento-card
      data-featured={featured || undefined}
      data-live={live}
      data-grabbed={grabbed || undefined}
      onPointerMove={look === "seigaiha" ? (e: React.PointerEvent<HTMLDivElement>) => {
        const b = e.currentTarget.getBoundingClientRect();
        setPt({ x: e.clientX - b.left, y: e.clientY - b.top });
      } : undefined}
      onPointerLeave={look === "seigaiha" ? () => setPt(null) : undefined}
      className={cn(
        "group relative min-h-56",
        grabbed && "z-30",
        open && "invisible",
        colSpans[colSpan],
        rowSpans[rowSpan],
        featured &&
          "before:pointer-events-none before:absolute before:inset-0 before:z-10 before:rounded-[var(--radius)] before:bg-linear-to-br before:from-primary before:via-ring/40 before:to-chart-3 before:p-px before:content-[''] before:[mask:linear-gradient(var(--foreground)_0_0)_content-box_exclude,linear-gradient(var(--foreground)_0_0)] rtl:before:bg-linear-to-bl",
      )}
      initial={false}
      animate={{ opacity: waiting ? 0 : 1, y: waiting && !prefersReduced ? distance.reveal : 0, scale: grabbed ? 1.03 : 1 }}
      transition={{ ...transition, layout: pace(spring.gentle, tempo), scale: pace(spring.snappy, tempo) }}
    >
      <Inner
        ref={details ? triggerRef : undefined}
        href={details ? undefined : href}
        type={details ? "button" : undefined}
        aria-expanded={details ? open : undefined}
        onClick={details ? () => setOpen(true) : undefined}
        className={cn(
          "relative flex h-full w-full flex-col justify-end overflow-hidden rounded-[var(--radius)] p-6 text-start",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          surface[variant ?? gridVariant],
          cardLook[look],
          grabbed && "shadow-[0_24px_48px_-20px_rgb(0_0_0/0.5)] ring-2 ring-ring",
          className,
        )}
        {...props}
      >
        {look === "washi" && <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: GRAIN }} />}
        {look === "seigaiha" && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 text-foreground opacity-0 transition-opacity duration-(--duration-slow) group-hover:opacity-[0.16] group-focus-within:opacity-[0.12] motion-reduce:transition-none"
            style={{
              backgroundImage: SEIGAIHA,
              maskImage: `radial-gradient(180px circle at ${pt ? `${pt.x}px ${pt.y}px` : "50% 50%"}, #000, transparent 70%)`,
              WebkitMaskImage: `radial-gradient(180px circle at ${pt ? `${pt.x}px ${pt.y}px` : "50% 50%"}, #000, transparent 70%)`,
            }}
          />
        )}
        {look === "editorial" && spine && (
          <span aria-hidden="true" className="absolute top-6 end-0 text-[11px] font-medium tracking-[0.3em] text-muted-foreground uppercase [writing-mode:vertical-rl]">
            {spine}
          </span>
        )}
        {corner && <span className={cn("absolute top-5 start-6 font-mono text-xs tabular-nums text-muted-foreground", look === "editorial" && "start-0 text-foreground")}>{corner}</span>}
        {line && (
          <span className="absolute top-5 end-5 grid size-8 place-items-center rounded-full border-[3px] bg-background text-xs font-bold" style={{ borderColor: line.color ?? "var(--primary)", color: line.color ?? "var(--primary)" }}>
            {line.code}
          </span>
        )}
        {showSeal && (
          <span aria-hidden="true" className="absolute top-5 end-5 grid size-9 rotate-[-8deg] place-items-center rounded-[6px] border-2 border-[var(--destructive)] text-[10px] font-bold text-[var(--destructive)] opacity-90">
            印
          </span>
        )}
        {sort && (
          <span
            role="button"
            tabIndex={0}
            aria-roledescription="sortable"
            aria-label={`Reorder ${title}, position ${position + 1} of ${sort.order.length}`}
            aria-pressed={grabbed}
            onKeyDown={onHandleKey}
            onBlur={() => grabbed && sort.setGrabbed(null)}
            onPointerDown={(e) => {
              if (prefersReduced) return;
              sort.setGrabbed(myKey);
              const start = { x: e.clientX, y: e.clientY };
              const up = (ev: PointerEvent) => {
                window.removeEventListener("pointerup", up);
                sort.setGrabbed(null);
                // Drop onto the card under the pointer.
                const el = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n !== ref.current && (n as HTMLElement).dataset?.bentoCard !== undefined && !ref.current?.contains(n));
                const cards = Array.from(ref.current?.parentElement?.querySelectorAll("[data-bento-card]") ?? []);
                const to = el ? cards.indexOf(el as Element) : -1;
                if (to >= 0 && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 8) {
                  sort.move(myKey, to);
                  sort.announce(`${title} moved to position ${to + 1}.`);
                }
              };
              window.addEventListener("pointerup", up);
            }}
            className="absolute top-3 end-3 z-30 grid size-8 cursor-grab touch-none place-items-center rounded-md text-muted-foreground opacity-60 hover:bg-muted hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring active:cursor-grabbing"
          >
            <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
              {[4, 8, 12].flatMap((y) => [6, 10].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.2" />))}
            </svg>
          </span>
        )}
        {background && (
          <div
            aria-hidden="true"
            inert
            className={cn(
              "pointer-events-none absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-standard)",
              "group-focus-within:scale-[1.03] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-focus-within:scale-100 motion-reduce:group-hover:scale-100",
              !live && "[&_*]:[animation-play-state:paused]",
              "motion-reduce:[&_*]:animate-none",
            )}
          >
            <LiveContext.Provider value={live}>{prefersReduced && poster ? poster : mountBg ? background : null}</LiveContext.Provider>
          </div>
        )}
        <motion.div layout={prefersReduced ? false : "position"} className={cn("relative z-10 flex flex-col gap-2", look === "editorial" && "pe-8")}>
          {icon && <span className="mb-2 inline-flex size-6 items-center text-primary [&>svg]:size-6">{icon}</span>}
          {kicker && <span className="text-xs tracking-wide text-muted-foreground">{kicker}</span>}
          <h3 className={cn("text-lg font-medium text-foreground", look === "editorial" && featured && "text-3xl tracking-tight")}>{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
          {href && (
            <span
              data-bento-cta
              className={cn(
                "mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary [--dx:-0.5rem] rtl:[--dx:0.5rem]",
                "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-standard) motion-reduce:transition-opacity",
                "group-focus-within:delay-(--stagger-base) group-hover:delay-(--stagger-base)",
                "[@media(hover:hover)]:translate-x-(--dx) [@media(hover:hover)]:opacity-0 motion-reduce:[@media(hover:hover)]:translate-x-0",
                "[@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100",
                "[@media(hover:hover)]:group-focus-within:translate-x-0 [@media(hover:hover)]:group-focus-within:opacity-100",
              )}
            >
              {cta}
              <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </span>
          )}
        </motion.div>
      </Inner>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[var(--radius)] border border-ring/40 opacity-0 transition-opacity duration-(--duration-base) ease-(--ease-standard) group-focus-within:opacity-100 group-hover:opacity-100"
      />
      {light && <CardLight light={light} cardRef={ref} />}
      {details && (
        <AnimatePresence onExitComplete={() => triggerRef.current?.focus()}>
          {open && <BentoDetail layoutId={layoutId} title={title} description={description} icon={icon} details={details} reduce={prefersReduced} tempo={tempo} onClose={() => setOpen(false)} closeRef={closeRef} />}
        </AnimatePresence>
      )}
    </motion.div>
  );
}

function BentoDetail({ layoutId, title, description, icon, details, reduce, tempo, onClose, closeRef }: { layoutId: string; title: string; description: string; icon?: React.ReactNode; details: React.ReactNode; reduce: boolean; tempo: number; onClose: () => void; closeRef: React.RefObject<HTMLButtonElement | null> }) {
  const t = reduce ? { duration: duration.fast } : pace(spring.spatial.panel, tempo);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <motion.div className="absolute inset-0 bg-background/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.base }} onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        layoutId={reduce ? undefined : layoutId}
        transition={t}
        initial={reduce ? { opacity: 0 } : undefined}
        animate={reduce ? { opacity: 1 } : undefined}
        exit={reduce ? { opacity: 0 } : undefined}
        className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-[var(--radius)] border border-border bg-card p-6"
      >
        {icon && <span className="mb-3 inline-flex size-6 text-primary [&>svg]:size-6">{icon}</span>}
        <h3 className="text-xl font-medium">{title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <motion.div className="mt-5 text-sm" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: duration.base } }} exit={{ opacity: 0, transition: { duration: duration.instant } }}>
          {details}
        </motion.div>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="absolute top-3 end-3 grid size-8 place-items-center rounded-full hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </motion.div>
    </div>
  );
}

/** Intentional empty cell for the `ma` look: keeps space without content. Hidden below two columns. */
export function BentoSpacer({ colSpan = 1, rowSpan = 1 }: { colSpan?: 1 | 2 | 3; rowSpan?: 1 | 2 }) {
  return <div aria-hidden="true" className={cn("hidden @xl:block", colSpans[colSpan], rowSpans[rowSpan])} />;
}
