"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { AnimatedButton, buttonHighlights } from "@/components/ui/animated-button";
import type { AnimatedButtonProps } from "@/components/ui/animated-button";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";

/** Largest displacement in px. Keeps small targets from feeling loose. */
const MAX_OFFSET = 8;
const PRESS_SCALE = 0.97;

/* One window listener for every magnetic element on the page, flushed once per frame. */
type PointerListener = (x: number, y: number) => void;
const listeners = new Set<PointerListener>();
let frame = 0;
let pointerX = 0;
let pointerY = 0;

function onWindowPointerMove(e: PointerEvent) {
  if (e.pointerType === "touch") return;
  pointerX = e.clientX;
  pointerY = e.clientY;
  if (!frame) {
    frame = requestAnimationFrame(() => {
      frame = 0;
      listeners.forEach((fn) => fn(pointerX, pointerY));
    });
  }
}

function subscribePointer(fn: PointerListener) {
  if (listeners.size === 0) window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
    if (listeners.size > 0) return;
    window.removeEventListener("pointermove", onWindowPointerMove);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

export type MagneticActionArea = "self" | "parent" | "global";

export interface MagneticOptions {
  /** Pull strength, 0–1. */
  strength?: number;
  /** Alias of `strength`. Wins when both are set. */
  intensity?: number;
  /** Activation radius around the element, in px. Used when `actionArea` is "self". */
  radius?: number;
  /** Alias of `radius`. Wins when both are set. */
  range?: number;
  /** Where the pointer attracts from: near the element, anywhere in its parent, or the whole page. @default "self" */
  actionArea?: MagneticActionArea;
}

interface MagnetState {
  ref: React.RefObject<HTMLSpanElement | null>;
  enabled: boolean;
  active: boolean;
  canMove: boolean;
  x: MotionValue<number>;
  y: MotionValue<number>;
  scale: MotionValue<number>;
  /** Pointer position relative to the element's centre, for highlights. */
  pointer: { x: MotionValue<number>; y: MotionValue<number>; opacity: MotionValue<number> };
  press: () => void;
  lock: (locked: boolean) => void;
}

function useMagnet(options: MagneticOptions & { off?: boolean; maxOffset?: number }): MagnetState {
  const {
    strength = 0.3,
    intensity,
    radius = 120,
    range,
    actionArea = "self",
    off = false,
    maxOffset = MAX_OFFSET,
  } = options;
  const pull = Math.min(1, Math.max(0, intensity ?? strength));
  const reach = range ?? radius;

  const ref = React.useRef<HTMLSpanElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const active = useActive(ref);
  const canMove = !prefersReduced && !off;
  const enabled = finePointer && canMove;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const glow = useMotionValue(0);
  const pressed = React.useRef(false);
  const locked = React.useRef(false);
  const releaseRef = React.useRef<(() => void) | null>(null);

  const moveTo = React.useCallback(
    (tx: number, ty: number, transition: typeof spring.gentle | typeof spring.snappy) => {
      animate(x, tx, transition);
      animate(y, ty, transition);
    },
    [x, y],
  );

  const rest = React.useCallback(() => {
    moveTo(0, 0, spring.gentle);
    animate(glow, 0, { duration: duration.base, ease: ease.exit });
  }, [moveTo, glow]);

  React.useEffect(() => {
    if (!enabled || !active) {
      rest();
      return;
    }
    const unsubscribe = subscribePointer((cx, cy) => {
      const el = ref.current;
      if (!el || pressed.current || locked.current) return;
      const r = el.getBoundingClientRect();
      const dx = cx - (r.left + r.width / 2);
      const dy = cy - (r.top + r.height / 2);
      let inside = true;
      if (actionArea === "self") inside = Math.hypot(dx, dy) < reach + Math.max(r.width, r.height) / 2;
      if (actionArea === "parent") {
        const p = el.parentElement?.getBoundingClientRect();
        inside = !!p && cx >= p.left && cx <= p.right && cy >= p.top && cy <= p.bottom;
      }
      if (!inside) {
        rest();
        return;
      }
      const length = Math.hypot(dx, dy) * pull;
      const ratio = length > maxOffset ? (maxOffset / length) * pull : pull;
      moveTo(dx * ratio, dy * ratio, spring.gentle);
      px.set(dx);
      py.set(dy);
      const over = cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom;
      animate(glow, over ? 1 : 0, { duration: duration.fast, ease: ease.standard });
    });
    return () => {
      unsubscribe();
      rest();
    };
  }, [enabled, active, actionArea, reach, pull, maxOffset, moveTo, rest, px, py, glow]);

  // Removes the release listeners if the component unmounts mid-press.
  React.useEffect(() => () => releaseRef.current?.(), []);

  const press = React.useCallback(() => {
    if (!canMove) return;
    releaseRef.current?.();
    pressed.current = true;
    moveTo(0, 0, spring.snappy); // release on press: the click lands on a still target
    animate(scale, PRESS_SCALE, spring.snappy);
    const release = () => {
      pressed.current = false;
      animate(scale, 1, spring.snappy);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      releaseRef.current = null;
    };
    releaseRef.current = release;
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
  }, [canMove, moveTo, scale]);

  const lock = React.useCallback(
    (value: boolean) => {
      locked.current = value;
      if (value) rest();
    },
    [rest],
  );

  return { ref, enabled, active, canMove, x, y, scale, pointer: { x: px, y: py, opacity: glow }, press, lock };
}

export interface MagneticProps extends MagneticOptions, Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: React.ReactNode;
  /** Largest displacement, in px. @default 8 */
  maxOffset?: number;
  /** Turns the magnet and press scale off. @default false */
  disabled?: boolean;
}

/** Gives any child the magnetic pull. The outer span stays still; only its contents move. */
export function Magnetic({
  strength,
  intensity,
  radius,
  range,
  actionArea,
  maxOffset,
  disabled = false,
  className,
  children,
  onPointerDown,
  onFocus,
  onBlur,
  ...props
}: MagneticProps) {
  const m = useMagnet({ strength, intensity, radius, range, actionArea, maxOffset, off: disabled });
  return (
    <span
      ref={m.ref}
      data-magnetic
      className={cn("inline-block", className)}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (e.button === 0) m.press();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        if (e.target.matches(":focus-visible")) m.lock(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        m.lock(false);
      }}
      {...props}
    >
      <motion.span data-magnetic-visual className="inline-block" style={{ x: m.x, y: m.y, scale: m.scale }}>
        {children}
      </motion.span>
    </span>
  );
}

export interface MagneticButtonProps extends AnimatedButtonProps, MagneticOptions {
  /** Tilts in 3D toward the pointer. Off under reduced motion and on touch. @default false */
  tilt?: boolean;
  /** Pointer-following highlight inside the button. @default true */
  highlight?: boolean;
}

const TILT_MAX = 8;
const clampTilt = (v: number) => Math.max(-TILT_MAX, Math.min(TILT_MAX, v));

/** AnimatedButton plus the magnet: every skin, state and effect, and it springs toward the cursor. */
export function MagneticButton({
  strength,
  intensity,
  radius,
  range,
  actionArea,
  tilt = false,
  highlight = true,
  variant = "solid",
  asChild,
  loading,
  status,
  disabled,
  onPointerDown,
  onFocus,
  onBlur,
  ...props
}: MagneticButtonProps) {
  const busy = (status === "loading" || (!status && loading)) && !asChild;
  const m = useMagnet({ strength, intensity, radius, range, actionArea, off: busy || disabled });
  const labelX = useTransform(m.x, (v) => v * 0.5);
  const labelY = useTransform(m.y, (v) => v * 0.5);
  const hitX = useTransform(m.x, (v) => -v);
  const hitY = useTransform(m.y, (v) => -v);
  const rotateX = useTransform(() => clampTilt(-m.pointer.y.get() * 0.2) * m.pointer.opacity.get());
  const rotateY = useTransform(() => clampTilt(m.pointer.x.get() * 0.2) * m.pointer.opacity.get());
  const tilting = tilt && m.enabled;

  return (
    <span ref={m.ref} data-magnetic className="inline-block">
      <motion.span
        className="inline-block"
        style={{ x: m.x, y: m.y, scale: m.scale, ...(tilting ? { rotateX, rotateY, transformPerspective: 600 } : {}) }}
      >
        <AnimatedButton
          variant={variant}
          asChild={asChild}
          loading={loading}
          status={status}
          disabled={disabled}
          pressScale={false}
          labelX={labelX}
          labelY={labelY}
          hitStyle={{ x: hitX, y: hitY }}
          overlay={
            m.enabled && highlight ? (
              <span className="absolute inset-0 flex items-center justify-center">
                <motion.span
                  data-magnetic-highlight
                  className={cn("size-24 shrink-0 rounded-full bg-[radial-gradient(closest-side,currentColor,transparent)]", buttonHighlights[variant])}
                  style={{ x: m.pointer.x, y: m.pointer.y, opacity: m.pointer.opacity }}
                />
              </span>
            ) : null
          }
          onPointerDown={(e) => {
            onPointerDown?.(e);
            if (e.button === 0) m.press();
          }}
          onFocus={(e) => {
            onFocus?.(e);
            if (e.target.matches(":focus-visible")) m.lock(true);
          }}
          onBlur={(e) => {
            onBlur?.(e);
            m.lock(false);
          }}
          {...props}
        />
      </motion.span>
    </span>
  );
}
