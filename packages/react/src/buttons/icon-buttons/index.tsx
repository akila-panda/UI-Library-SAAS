"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import { AnimatedButton } from "@/components/ui/animated-button";
import type { AnimatedButtonProps } from "@/components/ui/animated-button";

type Base = AnimatedButtonProps;

const svg = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
const t = (reduce: boolean) => (reduce ? { duration: 0 } : spring.snappy);

/* ── 1. Arrow (slides out, a new one slides in) ───────────────────────────── */

export function ArrowButton({ children, variant = "primary", direction = "right", ...props }: Base & { direction?: "right" | "up-right" }) {
  const d = direction === "right" ? "M5 12h14M13 6l6 6-6 6" : "M7 17L17 7M8 7h9v9";
  const out = direction === "right" ? "group-hover/btn:translate-x-5 rtl:group-hover/btn:-translate-x-5" : "group-hover/btn:translate-x-4 group-hover/btn:-translate-y-4";
  const inn =
    direction === "right"
      ? "-translate-x-5 group-hover/btn:translate-x-0 rtl:translate-x-5 rtl:group-hover/btn:translate-x-0"
      : "-translate-x-4 translate-y-4 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0";
  const move = "absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-standard) motion-reduce:transition-none";
  return (
    <AnimatedButton variant={variant} {...props}>
      {children}
      <span className="relative size-4 overflow-hidden">
        <svg {...svg} className={cn(move, out)}>
          <path d={d} />
        </svg>
        <svg {...svg} className={cn(move, inn)}>
          <path d={d} />
        </svg>
      </span>
    </AnimatedButton>
  );
}

/* ── 2. Expand (icon only, reveals its label on hover and focus) ──────────── */

export function ExpandIconButton({ icon, label, variant = "outline", className, ...props }: Omit<Base, "aria-label"> & { icon: React.ReactNode; label: string }) {
  const [open, setOpen] = React.useState(false);
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton
      variant={variant}
      aria-label={label}
      className={cn("h-10 gap-0 overflow-hidden rounded-full px-3", className)}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      {...props}
    >
      {icon}
      <motion.span
        aria-hidden="true"
        className="overflow-hidden whitespace-nowrap"
        initial={false}
        animate={{ width: open ? "auto" : 0, opacity: open ? 1 : 0, marginInlineStart: open ? 8 : 0 }}
        transition={reduce ? { duration: 0 } : { duration: duration.base, ease: open ? ease.enter : ease.exit }}
      >
        {label}
      </motion.span>
    </AnimatedButton>
  );
}

/* ── 3. Spin (icon turns on hover, spins while busy) ──────────────────────── */

export function SpinIconButton({ icon = "refresh", children, busy = false, variant = "outline", ...props }: Base & { icon?: "refresh" | "settings"; busy?: boolean }) {
  const d =
    icon === "refresh"
      ? "M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"
      : "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z";
  return (
    <AnimatedButton variant={variant} aria-busy={busy || undefined} {...props}>
      <svg
        {...svg}
        className={cn(
          "size-4 transition-transform duration-(--duration-hero) ease-(--ease-standard) group-hover/btn:rotate-180 motion-reduce:transition-none",
          busy && "animate-spin motion-reduce:animate-none",
        )}
      >
        <path d={d} />
      </svg>
      {children}
    </AnimatedButton>
  );
}

/* ── Toggle helper ────────────────────────────────────────────────────────── */

interface ToggleIconProps extends Omit<Base, "aria-label" | "aria-pressed"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (on: boolean) => void;
  /** Names for each state, e.g. ["Open menu", "Close menu"]. */
  labels?: [string, string];
}

function useToggle(p: ToggleIconProps) {
  const [inner, setInner] = React.useState(p.defaultPressed ?? false);
  const on = p.pressed ?? inner;
  return [on, () => (setInner(!on), p.onPressedChange?.(!on))] as const;
}

function ToggleIcon({ render, labels, expanded, variant = "ghost", size = "icon", onClick, pressed, defaultPressed, onPressedChange, ...props }: ToggleIconProps & { render: (on: boolean, reduce: boolean) => React.ReactNode; expanded?: boolean }) {
  const [on, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton
      variant={variant}
      size={size}
      aria-label={labels ? labels[on ? 1 : 0] : undefined}
      {...(expanded ? { "aria-expanded": on } : { "aria-pressed": on })}
      onClick={(e) => {
        onClick?.(e);
        toggle();
      }}
      {...props}
    >
      {render(on, reduce)}
    </AnimatedButton>
  );
}

/* ── 4. Menu (hamburger ↔ close) ──────────────────────────────────────────── */

export function MenuButton(props: ToggleIconProps) {
  return (
    <ToggleIcon
      labels={["Open menu", "Close menu"]}
      expanded
      {...props}
      render={(on, reduce) => (
        <svg {...svg} className="size-5">
          <motion.path initial={false} animate={{ d: on ? "M6 6L18 18" : "M4 7L20 7" }} transition={t(reduce)} />
          <motion.path initial={false} d="M4 12L20 12" animate={{ opacity: on ? 0 : 1, scaleX: on ? 0 : 1 }} transition={t(reduce)} />
          <motion.path initial={false} animate={{ d: on ? "M6 18L18 6" : "M4 17L20 17" }} transition={t(reduce)} />
        </svg>
      )}
    />
  );
}

/* ── 5. Theme (sun ↔ moon) ────────────────────────────────────────────────── */

export function ThemeToggleButton(props: ToggleIconProps) {
  const maskId = React.useId();
  return (
    <ToggleIcon
      labels={["Switch to dark theme", "Switch to light theme"]}
      {...props}
      render={(dark, reduce) => (
        <motion.svg {...svg} className="size-5" initial={false} animate={{ rotate: dark ? 40 : 90 }} transition={reduce ? { duration: 0 } : spring.gentle}>
          <mask id={maskId}>
            <rect width="24" height="24" fill="white" />
            <motion.circle initial={false} r="9" fill="black" animate={{ cx: dark ? 17 : 30, cy: dark ? 6 : 0 }} transition={t(reduce)} />
          </mask>
          <motion.circle cx="12" cy="12" fill="currentColor" stroke="none" mask={`url(#${maskId})`} initial={false} animate={{ r: dark ? 9 : 5 }} transition={t(reduce)} />
          <motion.g initial={false} animate={{ opacity: dark ? 0 : 1, scale: dark ? 0.5 : 1 }} transition={t(reduce)} style={{ transformOrigin: "12px 12px" }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <line key={a} x1="12" y1="2" x2="12" y2="4" transform={`rotate(${a} 12 12)`} />
            ))}
          </motion.g>
        </motion.svg>
      )}
    />
  );
}

/* ── 6. Play ↔ pause ──────────────────────────────────────────────────────── */

export function PlayPauseButton(props: ToggleIconProps) {
  return (
    <ToggleIcon
      labels={["Play", "Pause"]}
      variant="primary"
      className="rounded-full"
      {...props}
      render={(playing, reduce) => (
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
          <motion.path initial={false} animate={{ d: playing ? "M7 5h3.5v14H7z" : "M7 4.5l6 3.75v7.5L7 19.5z" }} transition={t(reduce)} />
          <motion.path initial={false} animate={{ d: playing ? "M13.5 5H17v14h-3.5z" : "M13 8.25l6 3.75-6 3.75z" }} transition={t(reduce)} />
        </svg>
      )}
    />
  );
}

/* ── 7. Disclosure chevron ("Show more" ↔ "Show less") ────────────────────── */

export function ChevronButton({ moreLabel = "Show more", lessLabel = "Show less", ...props }: Omit<ToggleIconProps, "labels"> & { moreLabel?: string; lessLabel?: string }) {
  return (
    <ToggleIcon
      expanded
      variant="ghost"
      size="md"
      {...props}
      render={(open, reduce) => (
        <>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={open ? "l" : "m"} initial={{ opacity: 0, y: reduce ? 0 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -6 }} transition={{ duration: duration.fast }}>
              {open ? lessLabel : moreLabel}
            </motion.span>
          </AnimatePresence>
          <motion.svg {...svg} className="size-4" initial={false} animate={{ rotate: open ? 180 : 0 }} transition={t(reduce)}>
            <path d="M6 9l6 6 6-6" />
          </motion.svg>
        </>
      )}
    />
  );
}

/* ── 8. Copy icon (copy ↔ check morph) ────────────────────────────────────── */

export function CopyIconButton({ value, variant = "ghost", ...props }: Omit<Base, "value" | "onCopy"> & { value: string }) {
  const [copied, setCopied] = React.useState(false);
  const reduce = usePrefersReducedMotion();
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <AnimatedButton
      variant={variant}
      size="icon"
      aria-label={copied ? "Copied" : "Copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 1500);
      }}
      {...props}
    >
      <span className="relative size-4">
        <AnimatePresence initial={false}>
          <motion.svg
            key={copied ? "c" : "i"}
            {...svg}
            className={cn("absolute inset-0 size-4", copied && "text-emerald-500")}
            initial={{ scale: reduce ? 1 : 0.5, opacity: 0, rotate: reduce ? 0 : -30 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: reduce ? 1 : 0.5, opacity: 0 }}
            transition={t(reduce)}
          >
            <path d={copied ? "M5 12.5l4.5 4.5L19 7.5" : "M9 9h10v10H9zM5 15V5h10"} />
          </motion.svg>
        </AnimatePresence>
      </span>
      <span className="sr-only" aria-live="polite">
        {copied ? "Copied to clipboard" : ""}
      </span>
    </AnimatedButton>
  );
}
