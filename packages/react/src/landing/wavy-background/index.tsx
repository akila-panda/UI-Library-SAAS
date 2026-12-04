"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const PALETTE = ["var(--primary)", "var(--ring)", "var(--chart-3)", "var(--chart-5)"];
/** Noise-time advance per millisecond. */
const RATE = { slow: 0.00008, fast: 0.0002 } as const;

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

export interface WavyBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Any CSS colours, including `var(--token)`. Defaults to the brand palette. */
  colors?: string[];
  /** Number of wave layers. */
  waveCount?: number;
  /** Animation speed. */
  speed?: "slow" | "fast";
  /** Wave height multiplier. */
  amplitude?: number;
  /** Blur in px, clamped to 8. */
  blur?: number;
  children?: React.ReactNode;
}

export function WavyBackground({
  colors = PALETTE,
  waveCount = 5,
  speed = "slow",
  amplitude = 1,
  blur = 8,
  className,
  children,
  ...props
}: WavyBackgroundProps) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const blurPx = Math.min(8, Math.max(0, blur));
  const colorsKey = colors.join("|");

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!wrap || !canvas || !ctx) return;

    const noise = createNoise();
    const list = colorsKey.split("|");
    const probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    probe.style.display = "none";
    wrap.appendChild(probe);

    let resolved: string[] = [];
    let w = 0;
    let h = 0;
    let t = 0;
    let last = 0;
    let frame = 0;
    let raf = 0;
    let inView = true;
    let visible = !document.hidden;

    const resolve = () => {
      resolved = list.map((c, i) => {
        probe.style.color = c;
        return getComputedStyle(probe).color || resolved[i] || "";
      });
    };

    const draw = () => {
      if (frame++ % 60 === 0) resolve();
      ctx.clearRect(0, 0, w, h);
      const amp = h * 0.12 * amplitude;
      for (let i = 0; i < waveCount; i++) {
        const baseY = h * (0.4 + (0.45 * i) / Math.max(1, waveCount - 1));
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 8; x += 8) {
          ctx.lineTo(x, baseY + noise(x * 0.0018 + i * 7, t + i * 3.1) * amp);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = resolved[i % resolved.length] || "currentColor";
        ctx.globalAlpha = 0.3;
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
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };

    const tick = (now: number) => {
      if (!last) last = now;
      t += (now - last) * RATE[speed];
      last = now;
      draw();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };
    const start = () => {
      if (reduced || raf || !inView || !visible) return;
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      inView ? start() : stop();
    });
    io.observe(wrap);
    const onVis = () => {
      visible = !document.hidden;
      visible ? start() : stop();
    };
    document.addEventListener("visibilitychange", onVis);
    const mo = new MutationObserver(() => {
      resolve();
      if (reduced) draw();
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });

    size();
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      probe.remove();
    };
  }, [colorsKey, waveCount, speed, amplitude, reduced]);

  return (
    <div ref={wrapRef} className={cn("relative isolate overflow-hidden bg-background", className)} {...props}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 size-full"
        style={{ filter: blurPx ? `blur(${blurPx}px)` : undefined }}
      />
      {children}
    </div>
  );
}
