"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, spring, stagger } from "@/lib/motion";

export interface ProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "color"> {
  /** Visual style. `steps` renders `max` discrete segments. */
  variant?: "bar" | "circle" | "steps";
  /** Current value, clamped to 0–`max`. Ignored while `indeterminate`. */
  value?: number;
  /** Maximum value. For `steps` it is the number of segments. */
  max?: number;
  /** Show a text value: a percentage, or "n of max" for `steps`. */
  showLabel?: boolean;
  /** Unknown duration. Drops `aria-valuenow` and plays a loop that pauses off-screen. */
  indeterminate?: boolean;
  /** Fill colour. Any CSS colour or variable. */
  color?: string;
  /** Visible name beside the value. Pass `aria-label` too when omitted. */
  label?: React.ReactNode;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi);

/** True while the element is on screen and the tab is visible. */
function useActive(ref: React.RefObject<Element | null>) {
  const [active, setActive] = React.useState(true);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = true;
    let tabVisible = document.visibilityState === "visible";
    const sync = () => setActive(inView && tabVisible);
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const onVis = () => {
      tabVisible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [ref]);
  return active;
}

/** True when the closest element resolves to `direction: rtl`. */
function useRtl(ref: React.RefObject<Element | null>) {
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => {
    if (ref.current) setRtl(getComputedStyle(ref.current).direction === "rtl");
  });
  return rtl;
}

/** Spring-driven 0–1 value. Starts empty so the first render fills in. */
function useFill(target: number, reduced: boolean | null, delay = 0) {
  const raw = useMotionValue(reduced ? target : 0);
  const sprung = useSpring(raw, spring.snappy);
  React.useEffect(() => {
    if (reduced) {
      raw.jump(target);
      sprung.jump(target);
      return;
    }
    if (!delay) {
      raw.set(target);
      return;
    }
    const t = window.setTimeout(() => raw.set(target), delay * 1000);
    return () => window.clearTimeout(t);
  }, [target, reduced, delay, raw, sprung]);
  return sprung;
}

/** Plays a looping animation only while `on && active`. Cancelled (and reverted) otherwise. */
function useLoop(
  ref: React.RefObject<HTMLElement | null>,
  on: boolean,
  active: boolean,
  keyframes: Record<string, number[] | string[]>,
  loopSeconds: number,
) {
  const frames = JSON.stringify(keyframes);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !on || !active) return;
    const controls = animate(el, JSON.parse(frames), { duration: loopSeconds, ease: "linear", repeat: Infinity });
    return () => controls.cancel();
  }, [ref, on, active, frames, loopSeconds]);
}

const HALF_RIGHT = "M 50 6 A 44 44 0 0 1 50 94";
const HALF_LEFT = "M 50 94 A 44 44 0 0 1 50 6";
const QUARTER = "M 50 6 A 44 44 0 0 1 94 50";

function Ring({
  ratio,
  reduced,
  indeterminate,
  active,
  text,
}: {
  ratio: number;
  reduced: boolean | null;
  indeterminate: boolean;
  active: boolean;
  text?: string;
}) {
  const first = useFill(Math.min(ratio * 2, 1), reduced);
  const second = useFill(Math.max(ratio * 2 - 1, 0), reduced);
  // Each half-ring rotates from hidden (-180°) to fully shown (0°): transform + clip only.
  const rotateA = useTransform(first, [0, 1], [-180, 0]);
  const rotateB = useTransform(second, [0, 1], [-180, 0]);
  const spin = React.useRef<HTMLDivElement>(null);
  useLoop(spin, indeterminate && !reduced, active, { rotate: [0, 360] }, duration.hero * 2);

  return (
    <div className="relative size-full">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        <circle cx="50" cy="50" r="44" fill="none" strokeWidth="8" className="stroke-muted" />
      </svg>
      {indeterminate ? (
        <div ref={spin} className="absolute inset-0" aria-hidden>
          <svg viewBox="0 0 100 100" className="size-full">
            <path d={QUARTER} fill="none" strokeWidth="8" stroke="var(--progress-color)" opacity={reduced ? 0.4 : 1} />
          </svg>
        </div>
      ) : (
        <>
          <div className="absolute inset-0" style={{ clipPath: "inset(0 0 0 50%)" }} aria-hidden>
            <motion.svg viewBox="0 0 100 100" className="size-full" style={{ rotate: rotateA }}>
              <path d={HALF_RIGHT} fill="none" strokeWidth="8" stroke="var(--progress-color)" />
            </motion.svg>
          </div>
          <div className="absolute inset-0" style={{ clipPath: "inset(0 50% 0 0)" }} aria-hidden>
            <motion.svg viewBox="0 0 100 100" className="size-full" style={{ rotate: rotateB }}>
              <path d={HALF_LEFT} fill="none" strokeWidth="8" stroke="var(--progress-color)" />
            </motion.svg>
          </div>
        </>
      )}
      {text && (
        <span aria-hidden className="absolute inset-0 grid place-items-center text-sm font-medium tabular-nums text-foreground">
          {text}
        </span>
      )}
    </div>
  );
}

function Segment({
  index,
  fill,
  reduced,
  rtl,
  indeterminate,
  active,
}: {
  index: number;
  fill: number;
  reduced: boolean | null;
  rtl: boolean;
  indeterminate: boolean;
  active: boolean;
}) {
  // Only the first 8 segments stagger; the rest fill together.
  const sprung = useFill(fill, reduced, Math.min(index, stagger.maxItems) * stagger.base);
  const ref = React.useRef<HTMLDivElement>(null);
  useLoop(ref, indeterminate && !reduced, active, { opacity: [0.35, 1, 0.35] }, duration.hero * 2);
  return (
    <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-muted">
      <motion.div
        ref={ref}
        className="h-full w-full rounded-full bg-(--progress-color)"
        style={{
          scaleX: indeterminate ? 1 : sprung,
          originX: rtl ? 1 : 0,
          opacity: indeterminate && reduced ? 0.4 : undefined,
        }}
      />
    </div>
  );
}

export function Progress({
  variant = "bar",
  value = 0,
  max = 100,
  showLabel = false,
  indeterminate = false,
  color = "var(--primary)",
  label,
  className,
  style,
  ...props
}: ProgressProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const slideRef = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const active = useActive(rootRef);
  const rtl = useRtl(rootRef);

  const safeMax = Math.max(variant === "steps" ? Math.round(max) : max, 1);
  const v = clamp(value, 0, safeMax);
  const ratio = v / safeMax;
  const text =
    variant === "steps"
      ? `${Math.round(v * 10) / 10} of ${safeMax}`
      : new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 0 }).format(ratio);

  const barFill = useFill(ratio, reduced);
  useLoop(
    slideRef,
    indeterminate && !reduced && variant === "bar",
    active,
    { x: rtl ? ["100%", "-250%"] : ["-100%", "250%"] },
    duration.hero * 3,
  );

  const inlineText = showLabel && variant !== "circle" && !indeterminate;

  return (
    <div
      ref={rootRef}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-valuenow={indeterminate ? undefined : v}
      aria-valuetext={indeterminate ? undefined : text}
      aria-busy={indeterminate || undefined}
      data-variant={variant}
      className={cn("flex flex-col gap-2 text-sm", variant === "circle" ? "size-24" : "w-full", className)}
      style={{ ...style, ["--progress-color" as string]: color }}
      {...props}
    >
      {(label || inlineText) && (
        <div className="flex items-baseline justify-between gap-3" aria-hidden>
          <span className="text-muted-foreground">{label}</span>
          {inlineText && <span className="font-medium tabular-nums text-foreground">{text}</span>}
        </div>
      )}

      {variant === "circle" && (
        <Ring
          ratio={ratio}
          reduced={reduced}
          indeterminate={indeterminate}
          active={active}
          text={showLabel && !indeterminate ? text : undefined}
        />
      )}

      {variant === "steps" && (
        <div className="flex w-full gap-1.5" aria-hidden>
          {Array.from({ length: safeMax }, (_, i) => (
            <Segment
              key={i}
              index={i}
              fill={clamp(v - i, 0, 1)}
              reduced={reduced}
              rtl={rtl}
              indeterminate={indeterminate}
              active={active}
            />
          ))}
        </div>
      )}

      {variant === "bar" && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
          {indeterminate ? (
            <div
              ref={slideRef}
              className={cn("h-full rounded-full bg-(--progress-color)", reduced ? "w-full opacity-40" : "w-2/5")}
            />
          ) : (
            <motion.div
              className="h-full w-full rounded-full bg-(--progress-color)"
              style={{ scaleX: barFill, originX: rtl ? 1 : 0 }}
            />
          )}
        </div>
      )}
    </div>
  );
}
