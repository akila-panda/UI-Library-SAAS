"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import { AnimatedButton } from "@/components/ui/animated-button";
import type { AnimatedButtonProps, ButtonStatus } from "@/components/ui/animated-button";
import { Swap } from "@/components/ui/state-buttons";

/* ── useHold: press-and-hold progress, pointer and keyboard ──────────────── */

export interface UseHoldOptions {
  /** Ms to hold. @default 1200 */
  duration?: number;
  onComplete: () => void;
  disabled?: boolean;
}

export function useHold({ duration: ms = 1200, onComplete, disabled }: UseHoldOptions) {
  const progress = useMotionValue(0);
  const [holding, setHolding] = React.useState(false);
  const active = React.useRef(false);
  const ctl = React.useRef<ReturnType<typeof animate> | null>(null);
  const done = React.useRef(onComplete);
  done.current = onComplete;

  const cancel = React.useCallback(() => {
    if (!active.current) return;
    active.current = false;
    setHolding(false);
    ctl.current?.stop();
    ctl.current = animate(progress, 0, { duration: duration.fast, ease: ease.exit });
  }, [progress]);

  const start = React.useCallback(() => {
    if (disabled || active.current) return;
    active.current = true;
    setHolding(true);
    ctl.current?.stop();
    ctl.current = animate(progress, 1, {
      duration: (ms * (1 - progress.get())) / 1000,
      ease: "linear",
      onComplete: () => {
        active.current = false;
        setHolding(false);
        done.current();
        animate(progress, 0, { duration: duration.slow, ease: ease.exit, delay: duration.base });
      },
    });
    window.addEventListener("pointerup", cancel, { once: true });
    window.addEventListener("pointercancel", cancel, { once: true });
  }, [disabled, ms, progress, cancel]);

  React.useEffect(() => () => ctl.current?.stop(), []);

  const bind = {
    onPointerDown: (e: React.PointerEvent) => e.button === 0 && start(),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!e.repeat && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        start();
      }
    },
    onKeyUp: (e: React.KeyboardEvent) => (e.key === " " || e.key === "Enter") && cancel(),
    onClick: (e: React.MouseEvent) => e.preventDefault(),
  };
  return { progress, holding, bind, cancel };
}

type Base = Omit<AnimatedButtonProps, "children" | "action" | "holdToConfirm" | "onConfirm" | "status" | "loading">;

interface HoldBase extends Base {
  children: React.ReactNode;
  /** Ms to hold. @default 1200 */
  holdDuration?: number;
  /** Runs once the hold completes. Drives loading → success / error. */
  action?: () => unknown | Promise<unknown>;
  onConfirm?: () => void;
  holdingLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
}

function useHoldAction({ action, onConfirm, holdDuration, disabled }: Pick<HoldBase, "action" | "onConfirm" | "holdDuration" | "disabled">) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle");
  const t = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(t.current), []);
  const hold = useHold({
    duration: holdDuration,
    disabled: disabled || status !== "idle",
    onComplete: async () => {
      onConfirm?.();
      if (!action) {
        setStatus("success");
      } else {
        setStatus("loading");
        try {
          await action();
          setStatus("success");
        } catch {
          setStatus("error");
        }
      }
      clearTimeout(t.current);
      t.current = setTimeout(() => setStatus("idle"), 1800);
    },
  });
  return { ...hold, status };
}

const hint = <span className="sr-only">, press and hold to confirm</span>;

/* ── 1. Fill (left to right) ──────────────────────────────────────────────── */

export function HoldFillButton({ children, holdDuration, action, onConfirm, holdingLabel = "Keep holding…", successLabel = "Done", variant = "outline", disabled, ...props }: HoldBase) {
  const h = useHoldAction({ action, onConfirm, holdDuration, disabled });
  return (
    <AnimatedButton
      variant={variant}
      status={h.status}
      successLabel={successLabel}
      disabled={disabled}
      overlay={<motion.span className="absolute inset-0 origin-left bg-current opacity-20 rtl:origin-right" style={{ scaleX: h.progress }} />}
      {...h.bind}
      {...props}
    >
      <Swap k={h.holding ? "h" : "i"}>{h.holding ? holdingLabel : children}</Swap>
      {hint}
    </AnimatedButton>
  );
}

/* ── 2. Radial (fills from the centre) ────────────────────────────────────── */

export function HoldRadialButton({ children, holdDuration, action, onConfirm, holdingLabel, successLabel = "Confirmed", variant = "primary", disabled, ...props }: HoldBase) {
  const h = useHoldAction({ action, onConfirm, holdDuration, disabled });
  const clip = useTransform(h.progress, (p) => `circle(${p * 75}% at 50% 50%)`);
  return (
    <AnimatedButton
      variant={variant}
      status={h.status}
      successLabel={successLabel}
      disabled={disabled}
      overlay={<motion.span className="absolute inset-0 bg-[color-mix(in_oklch,currentColor_28%,transparent)]" style={{ clipPath: clip }} />}
      {...h.bind}
      {...props}
    >
      <Swap k={h.holding && holdingLabel ? "h" : "i"}>{h.holding && holdingLabel ? holdingLabel : children}</Swap>
      {hint}
    </AnimatedButton>
  );
}

/* ── 3. Danger (fill plus a shake that grows) ─────────────────────────────── */

export function HoldDangerButton({ children, holdDuration, action, onConfirm, holdingLabel = "Deleting…", successLabel = "Deleted", className, disabled, ...props }: HoldBase) {
  const h = useHoldAction({ action, onConfirm, holdDuration, disabled });
  const reduce = usePrefersReducedMotion();
  const jitter = useMotionValue(0);
  React.useEffect(() => {
    if (!h.holding || reduce) return;
    let raf = 0;
    const tick = (t: number) => {
      jitter.set(Math.sin(t / 22) * 2.2 * h.progress.get());
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      jitter.set(0);
    };
  }, [h.holding, reduce, jitter, h.progress]);
  return (
    <motion.span className="inline-block" style={{ x: jitter }}>
      <AnimatedButton
        variant="outline"
        status={h.status}
        successLabel={successLabel}
        disabled={disabled}
        className={cn("border-destructive/50 text-destructive", className)}
        overlay={<motion.span className="absolute inset-0 origin-left bg-destructive rtl:origin-right" style={{ scaleX: h.progress, opacity: 0.18 }} />}
        {...h.bind}
        {...props}
      >
        <Swap k={h.holding ? "h" : "i"}>{h.holding ? holdingLabel : children}</Swap>
        {hint}
      </AnimatedButton>
    </motion.span>
  );
}

/* ── 4. Ring (icon button with a circular progress ring) ──────────────────── */

function Ring({ progress, size }: { progress: MotionValue<number>; size: number }) {
  const r = size / 2 - 2;
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className="pointer-events-none absolute inset-0 size-full -rotate-90" aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="2" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ pathLength: progress }} />
    </svg>
  );
}

export interface HoldRingButtonProps extends Omit<HoldBase, "children" | "holdingLabel"> {
  /** Icon in the middle. */
  icon: React.ReactNode;
  /** Accessible name. */
  label: string;
}

export function HoldRingButton({ icon, label, holdDuration, action, onConfirm, successLabel, variant = "ghost", className, disabled, ...props }: HoldRingButtonProps) {
  const h = useHoldAction({ action, onConfirm, holdDuration, disabled });
  return (
    <AnimatedButton
      variant={variant}
      size="icon"
      aria-label={label}
      status={h.status}
      successLabel={successLabel}
      disabled={disabled}
      className={cn("rounded-full", className)}
      overlay={<Ring progress={h.progress} size={40} />}
      {...h.bind}
      {...props}
    >
      {icon}
      {hint}
    </AnimatedButton>
  );
}

/* ── 5. Slide to confirm ──────────────────────────────────────────────────── */

export interface SlideToConfirmProps {
  /** Track label. */
  children?: React.ReactNode;
  successLabel?: React.ReactNode;
  action?: () => unknown | Promise<unknown>;
  onConfirm?: () => void;
  disabled?: boolean;
  className?: string;
}

const THUMB = 40;

export function SlideToConfirm({ children = "Slide to confirm", successLabel = "Confirmed", action, onConfirm, disabled, className }: SlideToConfirmProps) {
  const track = React.useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [max, setMax] = React.useState(0);
  const [status, setStatus] = React.useState<ButtonStatus>("idle");
  const labelOpacity = useTransform(x, [0, Math.max(1, max * 0.6)], [1, 0]);
  const fill = useTransform(x, (v) => v + THUMB);

  React.useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setMax(el.clientWidth - THUMB - 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const complete = async () => {
    animate(x, max, spring.snappy);
    onConfirm?.();
    setStatus("loading");
    try {
      await action?.();
      setStatus("success");
    } catch {
      setStatus("error");
    }
    setTimeout(() => {
      setStatus("idle");
      animate(x, 0, spring.gentle);
    }, 1800);
  };
  const release = () => (x.get() > max * 0.85 ? void complete() : animate(x, 0, spring.snappy));
  const locked = disabled || status !== "idle";

  return (
    <div ref={track} className={cn("relative flex h-12 w-64 items-center overflow-hidden rounded-full border border-border bg-muted/60 p-1 select-none", disabled && "opacity-50", className)}>
      <motion.span aria-hidden="true" className="absolute inset-y-1 left-1 rounded-full bg-primary/15" style={{ width: fill }} />
      <motion.span className="pointer-events-none absolute inset-0 flex items-center justify-center pl-8 text-sm text-muted-foreground" style={{ opacity: labelOpacity }}>
        {children}
      </motion.span>
      <motion.button
        type="button"
        role="slider"
        aria-label={typeof children === "string" ? children : "Slide to confirm"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={status === "idle" ? 0 : 100}
        aria-valuetext={status === "success" ? "Confirmed" : undefined}
        disabled={locked}
        drag={locked ? false : "x"}
        dragConstraints={{ left: 0, right: max }}
        dragElastic={0.05}
        dragMomentum={false}
        onDragEnd={release}
        onKeyDown={(e) => {
          if (locked) return;
          if (e.key === "ArrowRight" || e.key === "End" || e.key === "Enter") {
            e.preventDefault();
            void complete();
          }
        }}
        style={{ x, width: THUMB, height: THUMB }}
        className="relative z-10 flex shrink-0 cursor-grab items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        <Swap k={status}>
          {status === "idle" && <Chevrons />}
          {status === "loading" && <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />}
          {status === "success" && <Path d="M5 12.5l4.5 4.5L19 7.5" />}
          {status === "error" && <Path d="M7 7l10 10M17 7L7 17" />}
        </Swap>
      </motion.button>
      <span className="sr-only" aria-live="polite">
        {status === "success" ? (typeof successLabel === "string" ? successLabel : "Confirmed") : ""}
      </span>
    </div>
  );
}

const Path = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const Chevrons = () => <Path d="M7 7l5 5-5 5M13 7l5 5-5 5" />;
