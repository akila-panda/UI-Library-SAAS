"use client";

import * as React from "react";
import { animate, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

const PALETTE = ["var(--primary)", "var(--ring)", "var(--chart-3)", "var(--chart-5)"];
/** Noise-time advance per millisecond. */
const RATE = { slow: 0.00008, fast: 0.0002 } as const;
const OPACITY = 0.3;
/** Canvases with more device pixels than this use gradient edges instead of a blur filter. */
const BLUR_PIXELS = 1_500_000;
/** Average frame time, in ms, above which quality steps down, and the number of frames averaged. */
const FRAME_BUDGET = 22;
const FRAME_WINDOW = 60;
/** Largest amplitude gain from pointer and scroll energy. */
const MAX_GAIN = 0.15;
const QUALITY = ["full", "reduced", "minimal"] as const;
export type WavyQuality = (typeof QUALITY)[number];

function createNoise() {
  const perm = new Uint8Array(512);
  const base = Array.from({ length: 256 }, (_, i) => i);
  let seed = 7;
  for (let i = 255; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [base[i], base[j]] = [base[j], base[i]];
  }
  for (let i = 0; i < 512; i++) perm[i] = base[i & 255];
  const grad = [[1, 1], [-1, 1], [1, -1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]];
  const F = 0.5 * (Math.sqrt(3) - 1);
  const G = (3 - Math.sqrt(3)) / 6;
  const corner = (dx: number, dy: number, gi: number) => {
    let t = 0.5 - dx * dx - dy * dy;
    if (t < 0) return 0;
    t *= t;
    const g = grad[gi % 8];
    return t * t * (g[0] * dx + g[1] * dy);
  };
  return (x: number, y: number) => {
    const s = (x + y) * F;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * G;
    const x0 = x - (i - t);
    const y0 = y - (j - t);
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const ii = i & 255;
    const jj = j & 255;
    return (
      70 *
      (corner(x0, y0, perm[ii + perm[jj]]) +
        corner(x0 - i1 + G, y0 - j1 + G, perm[ii + i1 + perm[jj + j1]]) +
        corner(x0 - 1 + 2 * G, y0 - 1 + 2 * G, perm[ii + 1 + perm[jj + 1]]))
    );
  };
}

const noise = createNoise();

const waveBase = (i: number, count: number, height: number) => height * (0.4 + (0.45 * i) / Math.max(1, count - 1));
const waveY = (x: number, i: number, t: number, base: number, amp: number) =>
  base + noise(x * 0.0018 + i * 7, t + i * 3.1) * amp;

/** The first canvas frame as SVG paths, identical on server and client. */
function staticPaths(count: number, amplitude: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const points: string[] = [];
    for (let x = 0; x <= 1000; x += 20) {
      points.push(`L${x} ${waveY(x, i, 0, waveBase(i, count, 400), 400 * 0.12 * amplitude).toFixed(1)}`);
    }
    return `M0 400${points.join("")}L1000 400Z`;
  });
}

export interface WavyBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Any CSS colours, including `var(--token)`. Defaults to the brand palette. */
  colors?: string[];
  /** Number of wave layers. */
  waveCount?: number;
  /** Animation speed. */
  speed?: "slow" | "fast";
  /** Wave height multiplier. */
  amplitude?: number;
  /** Blur in px, clamped to 8. Large canvases use soft gradient edges instead. */
  blur?: number;
  /** Waves swell gently with the pointer and scrolling. Fine pointers only. @default false */
  interactive?: boolean;
  /** Called when slow frames lower the quality. It never goes back up. */
  onQualityChange?: (quality: WavyQuality) => void;
  children?: React.ReactNode;
}

export function WavyBackground({
  colors = PALETTE,
  waveCount = 5,
  speed = "slow",
  amplitude = 1,
  blur = 8,
  interactive = false,
  onQualityChange,
  className,
  children,
  ...props
}: WavyBackgroundProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const finePointer = useFinePointer();
  const active = useActive(wrapRef);
  const tempoRef = React.useRef(1);
  tempoRef.current = useTempo();
  const blurPx = Math.min(8, Math.max(0, blur));
  const colorsKey = colors.join("|");
  const paths = React.useMemo(() => staticPaths(waveCount, amplitude), [waveCount, amplitude]);

  const [ready, setReady] = React.useState(false);
  const [level, setLevel] = React.useState(0);
  const levelRef = React.useRef(0);
  const time = React.useRef(0);
  const energy = useMotionValue(0);
  const qualityRef = React.useRef(onQualityChange);
  qualityRef.current = onQualityChange;

  const reactive = interactive && finePointer && !reducedMotion && active;
  React.useEffect(() => {
    const wrap = wrapRef.current;
    if (!reactive || !wrap) return;
    let idle = 0;
    let lastY = window.scrollY;
    const settle = () => animate(energy, 0, { duration: duration.hero, ease: ease.standard });
    const push = (target: number) => {
      animate(energy, Math.min(1, target), spring.gentle);
      window.clearTimeout(idle);
      idle = window.setTimeout(settle, duration.instant * 1000);
    };
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = wrap.getBoundingClientRect();
      // Closer to the waves, in the lower part of the surface, means more energy.
      push((e.clientY - r.top) / Math.max(1, r.height));
    };
    const onScroll = () => {
      const delta = Math.abs(window.scrollY - lastY);
      lastY = window.scrollY;
      push(delta / 60);
    };
    wrap.addEventListener("pointermove", onPointer, { passive: true });
    wrap.addEventListener("pointerleave", settle);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      wrap.removeEventListener("pointermove", onPointer);
      wrap.removeEventListener("pointerleave", settle);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(idle);
      energy.stop();
      energy.set(0);
    };
  }, [reactive, energy]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return; // the SVG stays as the fallback

    const list = colorsKey.split("|");
    const probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    probe.style.display = "none";
    wrap.appendChild(probe);

    let resolved: string[] = [];
    let w = 0;
    let h = 0;
    let soft = false;
    let last = 0;
    let frame = 0;
    let raf = 0;
    let total = 0;
    let samples = 0;

    const resolve = () => {
      resolved = list.map((c, i) => {
        probe.style.color = c;
        return getComputedStyle(probe).color || resolved[i] || "";
      });
    };

    const draw = () => {
      if (frame++ % 60 === 0) resolve();
      ctx.clearRect(0, 0, w, h);
      const amp = h * 0.12 * amplitude * (1 + MAX_GAIN * energy.get());
      const waves = levelRef.current ? Math.ceil(waveCount * 0.6) : waveCount;
      for (let i = 0; i < waves; i++) {
        const base = waveBase(i, waves, h);
        const color = resolved[i % resolved.length] || "currentColor";
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 8; x += 8) ctx.lineTo(x, waveY(x, i, time.current, base, amp));
        ctx.lineTo(w, h);
        ctx.closePath();
        if (soft) {
          const gradient = ctx.createLinearGradient(0, base - amp, 0, base + amp);
          gradient.addColorStop(0, "transparent");
          gradient.addColorStop(1, color);
          ctx.fillStyle = gradient;
        } else {
          ctx.fillStyle = color;
        }
        ctx.globalAlpha = OPACITY;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      soft = blurPx > 0 && canvas.width * canvas.height > BLUR_PIXELS;
      canvas.style.filter = blurPx && !soft ? `blur(${blurPx}px)` : "";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!last) {
        last = now;
        return;
      }
      const delta = now - last;
      // At the lowest level, draw every other frame.
      if (levelRef.current === 2 && delta < 30) return;
      last = now;
      time.current += Math.min(delta, 100) * RATE[speed] * tempoRef.current;
      draw();
      if (levelRef.current < 2 && delta < 250) {
        total += delta;
        if (++samples === FRAME_WINDOW) {
          if (total / samples > FRAME_BUDGET) {
            levelRef.current += 1;
            setLevel(levelRef.current);
            qualityRef.current?.(QUALITY[levelRef.current]);
          }
          total = 0;
          samples = 0;
        }
      }
    };

    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    const mo = new MutationObserver(() => {
      resolve();
      draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });

    size();
    setReady(true);
    if (active && !reducedMotion) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mo.disconnect();
      probe.remove();
    };
  }, [colorsKey, waveCount, speed, amplitude, blurPx, active, reducedMotion, energy]);

  return (
    <div
      ref={wrapRef}
      data-wavy-quality={QUALITY[level]}
      className={cn("relative isolate overflow-hidden bg-background", className)}
      {...props}
    >
      {!ready && (
        <svg
          aria-hidden="true"
          data-wavy-fallback
          viewBox="0 0 1000 400"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 -z-10 size-full"
          style={{ filter: blurPx ? `blur(${blurPx}px)` : undefined }}
        >
          {paths.map((d, i) => (
            <path key={i} d={d} style={{ fill: colors[i % colors.length], opacity: OPACITY }} />
          ))}
        </svg>
      )}
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      {children}
    </div>
  );
}
