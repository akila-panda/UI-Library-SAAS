"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { mulberry32 } from "@/lib/hooks";
import { useTempo } from "@/components/ui/animated-button";

export interface SparklesProps extends React.HTMLAttributes<HTMLElement> {
  /** Particles per 600×300 px of area; scales with the element size. @default 80 */
  density?: number;
  /** Any CSS colour, including `var(--token)`. Resolved at runtime so theme changes apply. @default "var(--primary)" */
  color?: string;
  /** Smallest particle radius, in px. @default 0.4 */
  minSize?: number;
  /** Largest particle radius, in px. @default 1.4 */
  maxSize?: number;
  /** Twinkle speed multiplier. @default 1 */
  speed?: number;
  /** "background" fills the element; "text" wraps inline content and sparkles around it. @default "background" */
  mode?: "text" | "background";
  /** Particle shape. @default "dot" */
  shape?: "dot" | "star" | "plus";
  /** Slow drift: "up" rises like embers, "down" falls like snow. @default "none" */
  drift?: "none" | "up" | "down";
  /** Seed for stable particle placement. @default 1 */
  seed?: number;
}

interface Particle {
  x: number;
  y: number;
  r: number;
  f: number;
  ph: number;
}

export function Sparkles({
  density = 80,
  color = "var(--primary)",
  minSize = 0.4,
  maxSize = 1.4,
  speed = 1,
  mode = "background",
  shape = "dot",
  drift = "none",
  seed = 1,
  className,
  children,
  ...props
}: SparklesProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const tempo = useTempo();
  const speedRef = React.useRef(speed);
  const reducedMotion = useReducedMotion();
  speedRef.current = speed * tempo;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const host = canvas?.parentElement;
    if (!canvas || !ctx || !host) return;

    // Canvas cannot read var(--token), so resolve the colour through a probe element.
    const probe = document.createElement("span");
    probe.setAttribute("aria-hidden", "true");
    probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
    probe.style.color = color;
    host.appendChild(probe);

    let paint = getComputedStyle(probe).color;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let particles: Particle[] = [];

    const draw = (animate: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = paint;
      for (const p of particles) {
        const a = animate ? 0.5 + 0.5 * Math.sin(t * p.f + p.ph) : 0.6;
        ctx.globalAlpha = animate ? 0.15 + 0.85 * a : a;
        const r = animate ? p.r * (0.6 + 0.4 * a) : p.r;
        const y = drift === "none" || !animate ? p.y : (((p.y + (drift === "up" ? -1 : 1) * t * 12 * p.f) % h) + h) % h;
        ctx.beginPath();
        if (shape === "dot") ctx.arc(p.x, y, r, 0, Math.PI * 2);
        else {
          // Four-point star or plus, scaled up so it reads at small sizes.
          const R = r * 3;
          const k = shape === "star" ? R * 0.22 : R * 0.18;
          ctx.moveTo(p.x, y - R);
          ctx.lineTo(p.x + k, y - k);
          ctx.lineTo(p.x + R, y);
          ctx.lineTo(p.x + k, y + k);
          ctx.lineTo(p.x, y + R);
          ctx.lineTo(p.x - k, y + k);
          ctx.lineTo(p.x - R, y);
          ctx.lineTo(p.x - k, y - k);
          ctx.closePath();
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const frame = (now: number) => {
      t += Math.min((now - last) / 1000, 0.1) * speedRef.current;
      last = now;
      draw(true);
      raf = requestAnimationFrame(frame);
    };

    // Loops run only while on-screen, tab-visible and motion is allowed.
    const sync = () => {
      const run = visible && !document.hidden && !reducedMotion;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!run) {
        cancelAnimationFrame(raf);
        raf = 0;
        if (reducedMotion) draw(false);
      }
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      const count = Math.min(Math.max(4, Math.round((density * w * h) / (600 * 300))), density * 6);
      const rand = mulberry32(seed);
      particles = Array.from({ length: count }, () => ({
        x: rand() * w,
        y: rand() * h,
        r: minSize + rand() * Math.max(0, maxSize - minSize),
        f: 0.8 + rand() * 1.6,
        ph: rand() * Math.PI * 2,
      }));
      draw(!reducedMotion);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(host);
    const mo = new MutationObserver(() => {
      paint = getComputedStyle(probe).color;
      if (!raf) draw(false);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    document.addEventListener("visibilitychange", sync);
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
      probe.remove();
    };
  }, [density, color, minSize, maxSize, reducedMotion, shape, drift, seed]);

  const text = mode === "text";

  return React.createElement(
    text ? "span" : "div",
    { className: cn(text ? "relative inline-block" : "relative", className), ...props },
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute", text ? "-start-4 -top-2 h-[calc(100%+1rem)] w-[calc(100%+2rem)]" : "inset-0 size-full")}
    />,
    <span className={cn("relative", !text && "block")}>{children}</span>,
  );
}
