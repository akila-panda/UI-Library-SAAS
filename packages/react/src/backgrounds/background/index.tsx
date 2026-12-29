"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { mulberry32, useActive, usePrefersReducedMotion } from "@/lib/hooks";
import { useTempo } from "@/components/ui/animated-button";

/* ── Background shell ─────────────────────────────────────────────────────── */

export type BackgroundFade = "none" | "radial" | "top" | "bottom" | "edges" | "spotlight";
export type BackgroundQuality = "low" | "medium" | "high";

const FADES: Record<BackgroundFade, string | undefined> = {
  none: undefined,
  radial: "radial-gradient(ellipse at center, #000 30%, transparent 75%)",
  top: "linear-gradient(to bottom, transparent, #000 70%)",
  bottom: "linear-gradient(to top, transparent, #000 70%)",
  edges: "linear-gradient(to right, transparent, #000 15%, #000 85%, transparent), linear-gradient(to bottom, transparent, #000 15%, #000 85%, transparent)",
  spotlight: "radial-gradient(circle at var(--bg-x, 50%) var(--bg-y, 50%), #000 0%, transparent 45%)",
};

interface BackgroundContextValue {
  active: boolean;
  reduce: boolean;
  quality: BackgroundQuality;
  tempo: number;
  /** Pointer position relative to the shell, in px (-1 when outside or on touch). */
  pointer: React.RefObject<{ x: number; y: number }>;
}

const BackgroundContext = React.createContext<BackgroundContextValue | null>(null);

/** Shell state for custom layers: whether to animate, quality, tempo and the pointer. */
export function useBackground(): BackgroundContextValue {
  const ctx = React.useContext(BackgroundContext);
  const fallback = React.useRef({ x: -1, y: -1 });
  return ctx ?? { active: true, reduce: false, quality: "medium", tempo: 1, pointer: fallback };
}

export interface BackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Layers (any of the backgrounds below, stacked in order). */
  layers?: React.ReactNode;
  /** Edge fade mask applied to all layers. `spotlight` follows the pointer. @default "none" */
  fade?: BackgroundFade;
  /** Canvas density and frame budget. `low` also caps at 30 fps. @default "medium" */
  quality?: BackgroundQuality;
  /** Track the pointer for interactive layers and the spotlight fade. @default false */
  interactive?: boolean;
  /** Layer opacity, 0–1. @default 1 */
  intensity?: number;
}

/**
 * Wraps a section with animated background layers. Pauses every layer off-screen and in background
 * tabs, freezes under reduced motion, applies one fade mask, and keeps content above the layers.
 */
export function Background({ layers, fade = "none", quality = "medium", interactive = false, intensity = 1, className, style, children, onPointerMove, onPointerLeave, ...props }: BackgroundProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const layerRef = React.useRef<HTMLDivElement>(null);
  const active = useActive(ref);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const pointer = React.useRef({ x: -1, y: -1 });
  const mask = FADES[fade];
  const value = React.useMemo(() => ({ active: active && !reduce, reduce, quality, tempo, pointer }), [active, reduce, quality, tempo]);
  return (
    <div
      ref={ref}
      className={cn("relative isolate overflow-hidden", className)}
      style={style}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (!interactive || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        pointer.current = { x: e.clientX - b.left, y: e.clientY - b.top };
        layerRef.current?.style.setProperty("--bg-x", `${pointer.current.x}px`);
        layerRef.current?.style.setProperty("--bg-y", `${pointer.current.y}px`);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        pointer.current = { x: -1, y: -1 };
      }}
      {...props}
    >
      <BackgroundContext.Provider value={value}>
        <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ opacity: intensity, maskImage: mask, WebkitMaskImage: mask, maskComposite: fade === "edges" ? "intersect" : undefined, WebkitMaskComposite: fade === "edges" ? "source-in" : undefined }}>
          {layers}
        </div>
      </BackgroundContext.Provider>
      {children}
    </div>
  );
}

/* ── Canvas helper ────────────────────────────────────────────────────────── */

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  w: number;
  h: number;
  /** Seconds since start, already scaled by tempo. */
  t: number;
  /** Seconds since the last frame, scaled by tempo. */
  dt: number;
  pointer: { x: number; y: number };
  color: (name: string, alpha?: number) => string;
}

/** Resolves a CSS colour token (e.g. "--primary") to rgba for canvas use. */
function resolver(el: HTMLElement) {
  const cache = new Map<string, [number, number, number]>();
  const probe = document.createElement("span");
  probe.style.display = "none";
  el.appendChild(probe);
  return (name: string, alpha = 1) => {
    let rgb = cache.get(name);
    if (!rgb) {
      probe.style.color = name.startsWith("--") ? `var(${name})` : name;
      const m = getComputedStyle(probe).color.match(/[\d.]+/g)?.map(Number) ?? [128, 128, 128];
      // Modern browsers may return oklch/color(); fall back to a canvas round-trip.
      if (!/^rgb/.test(getComputedStyle(probe).color)) {
        const c = document.createElement("canvas").getContext("2d")!;
        c.fillStyle = getComputedStyle(probe).color;
        c.fillRect(0, 0, 1, 1);
        const d = c.getImageData(0, 0, 1, 1).data;
        rgb = [d[0]!, d[1]!, d[2]!];
      } else rgb = [m[0]!, m[1]!, m[2]!];
      cache.set(name, rgb);
    }
    return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
  };
}

/**
 * A canvas that fills its parent, handles DPR and resize, runs `draw` every frame only while the
 * background is active, and draws a single still frame under reduced motion.
 */
export function useCanvasLayer(draw: (f: CanvasFrame) => void, deps: React.DependencyList = []) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const { active, reduce, quality, tempo, pointer } = useBackground();
  const drawRef = React.useRef(draw);
  drawRef.current = draw;
  const t = React.useRef(0);

  React.useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const color = resolver(canvas.parentElement ?? document.body);
    const dpr = Math.min(window.devicePixelRatio || 1, quality === "high" ? 2 : quality === "medium" ? 1.5 : 1);
    let w = 0;
    let h = 0;
    const size = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(() => {
      size();
      if (!active) frame(0);
    });
    ro.observe(canvas);
    let raf = 0;
    let last = performance.now();
    const minGap = quality === "low" ? 1000 / 30 : 0;
    const frame = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      drawRef.current({ ctx, w, h, t: t.current, dt, pointer: pointer.current, color });
    };
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const gap = now - last;
      if (gap < minGap) return;
      last = now;
      const dt = Math.min(0.05, gap / 1000) * tempo;
      t.current += dt;
      frame(dt);
    };
    if (active) raf = requestAnimationFrame(loop);
    else frame(0);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduce, quality, tempo, ...deps]);

  return ref;
}

/** Stable seeded random for a layer. */
export function useLayerRandom(seed: number) {
  return React.useMemo(() => mulberry32(seed), [seed]);
}
