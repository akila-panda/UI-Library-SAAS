"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { animate, motion, useMotionValue } from "motion/react";
import { mulberry32, usePrefersReducedMotion } from "@/lib/hooks";
import { ease } from "@/lib/motion";
import { AnimatedButton, pace, useTempo } from "@/components/ui/animated-button";
import type { AnimatedButtonProps } from "@/components/ui/animated-button";

export type ClickEffectVariant = "ripple" | "ring" | "crosshair" | "burst" | "sparkles" | "confetti" | "float" | "shockwave";
export type ClickEffect = ClickEffectVariant | "jelly";

export interface EffectOptions {
  /** Effect colour. Particles fall back to the brand palette. @default "currentColor" */
  color?: string;
  /** Effect size in px (ring, crosshair, shockwave, particle reach). */
  size?: number;
  /** Ms the effect lasts. Each variant has its own default. */
  duration?: number;
  /** Particle count for burst, sparkles and confetti. */
  particles?: number;
  /** Content that floats up with `float`. @default "+1" */
  floatContent?: React.ReactNode;
}

type Hit = { id: number; x: number; y: number; w: number; h: number };

const PALETTE = ["var(--primary)", "var(--ring)", "var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const DEFAULT_MS: Record<ClickEffectVariant, number> = { ripple: 700, ring: 400, crosshair: 400, burst: 400, sparkles: 700, confetti: 900, float: 700, shockwave: 400 };

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="size-full" aria-hidden="true">
      <path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0z" fill="currentColor" />
    </svg>
  );
}

/** One played effect at (x, y). Particles are seeded per click, so renders are deterministic. */
function Effect({ hit, variant, opts, tempo, onDone }: { hit: Hit; variant: ClickEffectVariant; opts: EffectOptions; tempo: number; onDone: () => void }) {
  const rand = mulberry32(hit.id * 9301);
  const sec = (opts.duration ?? DEFAULT_MS[variant]) / 1000 / tempo;
  const color = opts.color ?? "currentColor";
  const at = { left: hit.x, top: hit.y, color };
  const done = { onAnimationComplete: onDone };
  const count = opts.particles ?? (variant === "confetti" ? 18 : variant === "sparkles" ? 8 : 10);
  const reach = (opts.size ?? 60) / 2;

  if (variant === "ripple") {
    const size = opts.size ?? Math.hypot(Math.max(hit.x, hit.w - hit.x), Math.max(hit.y, hit.h - hit.y)) * 2;
    return (
      <motion.span aria-hidden="true" className="absolute rounded-full bg-current" style={{ ...at, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }} initial={{ scale: 0, opacity: 0.25 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: sec, ease: ease.enter }} {...done} />
    );
  }
  if (variant === "ring" || variant === "shockwave") {
    const size = opts.size ?? (variant === "shockwave" ? Math.max(hit.w, hit.h) * 1.6 : 64);
    return (
      <motion.span aria-hidden="true" className="absolute rounded-full border-2 border-current" style={{ ...at, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }} initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: sec, ease: ease.enter }} {...done} />
    );
  }
  if (variant === "crosshair") {
    const size = opts.size ?? 48;
    return (
      <span aria-hidden="true" className="absolute" style={at}>
        {[0, 90, 180, 270].map((deg, i) => (
          <motion.span
            key={deg}
            className="absolute top-0 left-0 h-0.5 origin-left rounded-full bg-current"
            style={{ width: size / 3, rotate: deg, marginTop: -1 }}
            initial={{ x: 2, opacity: 1, scaleX: 0 }}
            animate={{ x: size / 2, opacity: 0, scaleX: [0, 1, 0.4] }}
            transition={{ duration: sec, ease: ease.enter }}
            onAnimationComplete={i === 0 ? onDone : undefined}
          />
        ))}
      </span>
    );
  }
  if (variant === "float") {
    return (
      <motion.span aria-hidden="true" className="absolute -translate-x-1/2 text-sm font-semibold tabular-nums" style={{ ...at, top: hit.y - 10, color: opts.color ?? "var(--primary)" }} initial={{ y: 0, opacity: 0, scale: 0.7 }} animate={{ y: -34, opacity: [0, 1, 0], scale: 1 }} transition={{ duration: sec, ease: ease.enter }} {...done}>
        {opts.floatContent ?? "+1"}
      </motion.span>
    );
  }
  return (
    <>
      {Array.from({ length: count }, (_, i) => {
        const a = variant === "burst" ? (i / count) * Math.PI * 2 : rand() * Math.PI * 2;
        const dist = variant === "burst" ? reach * 0.9 : reach * (0.7 + rand());
        const dx = Math.cos(a) * dist;
        const dy = Math.sin(a) * dist;
        const c = opts.color ?? PALETTE[i % PALETTE.length];
        const common = { key: i, "aria-hidden": true as const, onAnimationComplete: i === 0 ? onDone : undefined };
        if (variant === "sparkles") {
          const s = 8 + rand() * 8;
          return (
            <motion.span {...common} className="absolute" style={{ left: hit.x, top: hit.y, width: s, height: s, marginLeft: -s / 2, marginTop: -s / 2, color: c }} initial={{ x: 0, y: 0, scale: 0, rotate: 0 }} animate={{ x: dx, y: dy, scale: [0, 1, 0], rotate: 90 }} transition={{ duration: sec, ease: ease.enter, delay: (i * 0.03) / tempo }} />
          );
        }
        if (variant === "confetti") {
          return (
            <motion.span {...common} className="absolute h-2 w-1 rounded-[1px]" style={{ left: hit.x, top: hit.y, background: c }} initial={{ x: 0, y: 0, rotate: 0, opacity: 1 }} animate={{ x: dx * 1.4, y: [0, dy * 1.2 - 18, dy * 1.2 + 40], rotate: (rand() - 0.5) * 720, opacity: [1, 1, 0] }} transition={{ duration: sec, ease: [0.2, 0.6, 0.4, 1] }} />
          );
        }
        return (
          <motion.span {...common} className="absolute size-1.5 rounded-full" style={{ left: hit.x, top: hit.y, marginLeft: -3, marginTop: -3, background: c }} initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: dx, y: dy, opacity: 0, scale: 0.4 }} transition={{ duration: sec, ease: ease.enter }} />
        );
      })}
    </>
  );
}

function useHits() {
  const [hits, setHits] = React.useState<Hit[]>([]);
  const id = React.useRef(0);
  const add = React.useCallback((h: Omit<Hit, "id">) => setHits((l) => [...l.slice(-7), { ...h, id: ++id.current }]), []);
  const remove = React.useCallback((hid: number) => setHits((l) => l.filter((x) => x.id !== hid)), []);
  return { hits, add, remove };
}

/* ── ClickEffect: plays an effect on clicks inside an area, or page-wide ──── */

export interface ClickEffectProps extends EffectOptions {
  variant?: ClickEffectVariant;
  /** Area that listens. Omit to wrap `children` in a listening span; `"page"` listens everywhere. */
  scope?: React.RefObject<HTMLElement | null> | "page";
  disabled?: boolean;
  children?: React.ReactNode;
  className?: string;
}

/** Effects render in a fixed layer that never catches the pointer, so clicks reach what is underneath. */
export function ClickEffect({ variant = "ring", scope, disabled, children, className, ...opts }: ClickEffectProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const own = React.useRef<HTMLSpanElement>(null);
  const { hits, add, remove } = useHits();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  React.useEffect(() => {
    if (disabled || reduce) return;
    const target: EventTarget | null = scope === "page" ? window : scope ? scope.current : own.current;
    if (!target) return;
    const onUp = (e: Event) => {
      const p = e as PointerEvent;
      if (p.button !== 0) return;
      add({ x: p.clientX, y: p.clientY, w: 0, h: 0 });
    };
    target.addEventListener("pointerup", onUp);
    return () => target.removeEventListener("pointerup", onUp);
  }, [scope, disabled, reduce, add]);

  const layer =
    mounted &&
    createPortal(
      <span className="pointer-events-none fixed inset-0 z-[100]" aria-hidden="true">
        {hits.map((h) => (
          <Effect key={h.id} hit={h} variant={variant} opts={opts} tempo={tempo} onDone={() => remove(h.id)} />
        ))}
      </span>,
      document.body,
    );

  if (scope) return <>{children}{layer}</>;
  return (
    <span ref={own} className={className ?? "inline-block"}>
      {children}
      {layer}
    </span>
  );
}

/* ── ParticleBurst: particles from one side of the parent, restart per trigger ── */

export interface ParticleBurstProps {
  /** Change this value to play a new burst (e.g. a click count). Falsy values do nothing. */
  trigger: number | string | boolean | null | undefined;
  side?: "top" | "bottom" | "left" | "right" | "center";
  align?: "start" | "center" | "end";
  count?: number;
  /** Distance travelled, px. @default 30 */
  radius?: number;
  /** Arc in degrees, centred on the side's outward direction. @default 360 */
  spread?: number;
  /** Seconds. @default 0.8 */
  duration?: number;
  /** Seconds between particles. @default 0.05 */
  stagger?: number;
  /** Dot size, px. @default 4 */
  size?: number;
  className?: string;
}

const OUT: Record<NonNullable<ParticleBurstProps["side"]>, number> = { top: -90, bottom: 90, left: 180, right: 0, center: -90 };

/** Place inside a `relative` parent (AnimatedButton's root is). Uses `currentColor`. */
export function ParticleBurst({ trigger, side = "top", align = "center", count = 6, radius = 30, spread = 360, duration = 0.8, stagger = 0.05, size = 4, className }: ParticleBurstProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  if (!trigger || reduce) return null;
  const pos = align === "start" ? "0%" : align === "end" ? "100%" : "50%";
  const origin: React.CSSProperties =
    side === "top" ? { left: pos, top: 0 } : side === "bottom" ? { left: pos, top: "100%" } : side === "left" ? { left: 0, top: pos } : side === "right" ? { left: "100%", top: pos } : { left: "50%", top: "50%" };
  return (
    <span key={String(trigger)} aria-hidden="true" className={`pointer-events-none absolute ${className ?? ""}`} style={origin}>
      {Array.from({ length: count }, (_, i) => {
        const deg = OUT[side] + (spread >= 360 ? (i / count) * 360 : -spread / 2 + (spread * i) / Math.max(1, count - 1));
        const a = (deg * Math.PI) / 180;
        return (
          <motion.span
            key={i}
            className="absolute rounded-full bg-current"
            style={{ width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }}
            initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
            animate={{ x: Math.cos(a) * radius, y: Math.sin(a) * radius, scale: [0, 1, 0], opacity: [0, 1, 0] }}
            transition={pace({ duration, ease: "easeOut" as const, delay: i * stagger }, tempo)}
          />
        );
      })}
    </span>
  );
}

/* ── ClickEffectButton ────────────────────────────────────────────────────── */

export interface ClickEffectButtonProps extends Omit<AnimatedButtonProps, "clickEffect" | "color">, Omit<EffectOptions, "size"> {
  /** Effect size in px. */
  effectSize?: number;
  /** What plays where the button is clicked. Off under reduced motion. */
  effect: ClickEffect;
}

export function ClickEffectButton({ effect, color, effectSize: size, duration, particles, floatContent, onPointerUp, onClick, children, ...props }: ClickEffectButtonProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const { hits, add, remove } = useHits();
  const sx = useMotionValue(1);
  const sy = useMotionValue(1);
  const opts = { color, size, duration, particles, floatContent };
  const play = (el: HTMLElement, cx?: number, cy?: number) => {
    if (reduce) return;
    if (effect === "jelly") {
      const t = pace({ duration: (duration ?? 700) / 1000, ease: ease.standard }, tempo);
      animate(sx, [1, 1.12, 0.94, 1.03, 1], t);
      animate(sy, [1, 0.88, 1.06, 0.98, 1], t);
      return;
    }
    const b = el.getBoundingClientRect();
    add({ x: cx === undefined ? b.width / 2 : cx - b.left, y: cy === undefined ? b.height / 2 : cy - b.top, w: b.width, h: b.height });
  };
  const layer = (v: ClickEffectVariant) => hits.map((h) => <Effect key={h.id} hit={h} variant={v} opts={opts} tempo={tempo} onDone={() => remove(h.id)} />);

  return (
    <motion.span className="relative inline-block" style={{ scaleX: sx, scaleY: sy }}>
      <AnimatedButton
        onPointerUp={(e) => {
          onPointerUp?.(e);
          if (e.button === 0) play(e.currentTarget, e.clientX, e.clientY);
        }}
        onClick={(e) => {
          onClick?.(e);
          if (e.detail === 0) play(e.currentTarget); // keyboard: play from the centre
        }}
        overlay={effect === "ripple" ? layer("ripple") : undefined}
        {...props}
      >
        {children}
      </AnimatedButton>
      {effect !== "ripple" && effect !== "jelly" && <span className="pointer-events-none absolute inset-0">{layer(effect)}</span>}
    </motion.span>
  );
}

