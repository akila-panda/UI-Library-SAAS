"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { mulberry32 } from "@/lib/hooks";
import { useBackground, useCanvasLayer } from "@/components/ui/background";

/* Every layer fills its parent absolutely, is decorative (aria-hidden on the shell), takes colour tokens
   (default --foreground / --primary), pauses off-screen via <Background>, and freezes under reduced motion.
   Layers also work on their own inside any `relative` element. */

const fill = "absolute inset-0 h-full w-full";
type Tone = string;
const css = (c: Tone) => (c.startsWith("--") ? `var(${c})` : c);

/* ── 1. Grid pattern (lines, dots, crosses, dashed) ───────────────────────── */

export interface GridPatternProps extends React.HTMLAttributes<HTMLDivElement> {
  /** @default "lines" */
  variant?: "lines" | "dots" | "cross" | "dashed";
  /** Cell size in px. @default 32 */
  cell?: number;
  /** Colour token or CSS colour. @default "--foreground" */
  color?: Tone;
  /** Line/dot alpha. @default 0.12 */
  opacity?: number;
  /** Drifts the grid diagonally. @default false */
  drift?: boolean;
}

export function GridPattern({ variant = "lines", cell = 32, color = "--foreground", opacity = 0.12, drift = false, className, style, ...props }: GridPatternProps) {
  const { active } = useBackground();
  const c = `color-mix(in oklch, ${css(color)} ${opacity * 100}%, transparent)`;
  const bg = {
    lines: `linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
    dashed: `repeating-linear-gradient(90deg, ${c} 0 4px, transparent 4px 8px), repeating-linear-gradient(0deg, ${c} 0 4px, transparent 4px 8px)`,
    dots: `radial-gradient(${c} 1.2px, transparent 1.4px)`,
    cross: `radial-gradient(${c} 1px, transparent 1px), linear-gradient(${c} 1px, transparent 1px), linear-gradient(90deg, ${c} 1px, transparent 1px)`,
  }[variant];
  const size = variant === "dashed" ? `${cell}px 1px, 1px ${cell}px` : variant === "cross" ? `${cell}px ${cell}px, ${cell}px ${cell}px, ${cell}px ${cell}px` : `${cell}px ${cell}px`;
  return (
    <div
      className={cn(fill, drift && "motion-safe:animate-[grid-drift_calc(20s/var(--tempo,1))_linear_infinite]", drift && !active && "[animation-play-state:paused]", className)}
      style={{ backgroundImage: bg, backgroundSize: size, "--cell": `${cell}px`, ...style } as React.CSSProperties}
      {...props}
    >
      <style>{"@keyframes grid-drift{to{background-position:var(--cell) var(--cell)}}"}</style>
    </div>
  );
}

/* ── 2. Flickering grid (canvas) ──────────────────────────────────────────── */

export interface FlickeringGridProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Square size in px. @default 4 */
  square?: number;
  /** Gap between squares in px. @default 6 */
  gap?: number;
  color?: Tone;
  /** Max alpha. @default 0.3 */
  maxOpacity?: number;
  /** Chance per square per second to change. @default 0.3 */
  flicker?: number;
}

export function FlickeringGrid({ square = 4, gap = 6, color = "--primary", maxOpacity = 0.3, flicker = 0.3, className, ...props }: FlickeringGridProps) {
  const cells = React.useRef<Float32Array | null>(null);
  const dims = React.useRef("");
  const rand = React.useMemo(() => mulberry32(11), []);
  const ref = useCanvasLayer(({ ctx, w, h, dt, color: col }) => {
    const step = square + gap;
    const cols = Math.ceil(w / step);
    const rows = Math.ceil(h / step);
    if (dims.current !== `${cols}x${rows}`) {
      dims.current = `${cols}x${rows}`;
      cells.current = Float32Array.from({ length: cols * rows }, () => rand() * maxOpacity);
    }
    const a = cells.current!;
    for (let i = 0; i < a.length; i++) {
      if (dt && rand() < flicker * dt) a[i] = rand() * maxOpacity;
      ctx.fillStyle = col(color, a[i]);
      ctx.fillRect((i % cols) * step, Math.floor(i / cols) * step, square, square);
    }
  }, [square, gap, color, maxOpacity, flicker]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 3. Retro grid (perspective floor) ────────────────────────────────────── */

export interface RetroGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Floor tilt in degrees. @default 65 */
  angle?: number;
  cell?: number;
  color?: Tone;
}

export function RetroGrid({ angle = 65, cell = 60, color = "--primary", className, ...props }: RetroGridProps) {
  const { active } = useBackground();
  const c = `color-mix(in oklch, ${css(color)} 45%, transparent)`;
  return (
    <div className={cn(fill, "overflow-hidden [perspective:220px]", className)} {...props}>
      <div className="absolute inset-0" style={{ transform: `rotateX(${angle}deg)` }}>
        <div
          className={cn("absolute -inset-x-1/2 -top-full bottom-0 motion-safe:animate-[retro-grid_calc(15s/var(--tempo,1))_linear_infinite]", !active && "[animation-play-state:paused]")}
          style={{ backgroundImage: `linear-gradient(to right, ${c} 1px, transparent 0), linear-gradient(to bottom, ${c} 1px, transparent 0)`, backgroundSize: `${cell}px ${cell}px`, "--cell": `${cell}px` } as React.CSSProperties}
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/80" />
      <style>{"@keyframes retro-grid{from{transform:translateY(-50%)}to{transform:translateY(0)}}"}</style>
    </div>
  );
}

/* ── 4. Meteors ───────────────────────────────────────────────────────────── */

export interface MeteorsProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Meteors at once. @default 12 */
  count?: number;
  /** Fall angle in degrees from vertical. @default 35 */
  angle?: number;
  color?: Tone;
}

export function Meteors({ count = 12, angle = 35, color = "--foreground", className, ...props }: MeteorsProps) {
  const rand = React.useMemo(() => mulberry32(5), []);
  const list = React.useRef<{ x: number; y: number; v: number; len: number; delay: number }[]>([]);
  const ref = useCanvasLayer(({ ctx, w, h, dt, color: col }) => {
    const rad = (angle * Math.PI) / 180;
    const dx = -Math.sin(rad);
    const dy = Math.cos(rad);
    const spawn = (first = false) => ({ x: rand() * (w + h * 0.6), y: first ? rand() * h : -20, v: 220 + rand() * 260, len: 60 + rand() * 90, delay: first ? 0 : rand() * 3 });
    while (list.current.length < count) list.current.push(spawn(true));
    list.current.length = count;
    for (const m of list.current) {
      if (m.delay > 0) {
        m.delay -= dt;
        continue;
      }
      m.x += dx * m.v * dt;
      m.y += dy * m.v * dt;
      const g = ctx.createLinearGradient(m.x, m.y, m.x - dx * m.len, m.y - dy * m.len);
      g.addColorStop(0, col(color, 0.9));
      g.addColorStop(1, col(color, 0));
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - dx * m.len, m.y - dy * m.len);
      ctx.stroke();
      ctx.fillStyle = col(color, 1);
      ctx.fillRect(m.x - 1, m.y - 1, 2, 2);
      if (m.y > h + 50 || m.x < -200) Object.assign(m, spawn());
    }
  }, [count, angle, color]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 5. Particles (drift, link lines, pointer repel) ──────────────────────── */

export interface ParticlesProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Particles per 10,000 px². @default 1.2 */
  density?: number;
  color?: Tone;
  /** Draw lines between near particles. @default true */
  links?: boolean;
  /** Pointer pushes particles away (needs <Background interactive>). @default true */
  repel?: boolean;
}

export function Particles({ density = 1.2, color = "--foreground", links = true, repel = true, className, ...props }: ParticlesProps) {
  const rand = React.useMemo(() => mulberry32(3), []);
  const ps = React.useRef<{ x: number; y: number; vx: number; vy: number; r: number }[]>([]);
  const ref = useCanvasLayer(({ ctx, w, h, dt, pointer, color: col }) => {
    const want = Math.round(((w * h) / 10000) * density);
    while (ps.current.length < want) ps.current.push({ x: rand() * w, y: rand() * h, vx: (rand() - 0.5) * 14, vy: (rand() - 0.5) * 14, r: 0.6 + rand() * 1.4 });
    ps.current.length = Math.min(ps.current.length, want);
    const P = ps.current;
    for (const p of P) {
      if (repel && pointer.x >= 0) {
        const ddx = p.x - pointer.x;
        const ddy = p.y - pointer.y;
        const d = Math.hypot(ddx, ddy);
        if (d < 100 && d > 0) {
          p.x += (ddx / d) * (100 - d) * 0.06;
          p.y += (ddy / d) * (100 - d) * 0.06;
        }
      }
      p.x = (p.x + p.vx * dt + w) % w;
      p.y = (p.y + p.vy * dt + h) % h;
      ctx.fillStyle = col(color, 0.6);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!links) return;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const d = Math.hypot(P[i]!.x - P[j]!.x, P[i]!.y - P[j]!.y);
        if (d < 90) {
          ctx.strokeStyle = col(color, 0.18 * (1 - d / 90));
          ctx.beginPath();
          ctx.moveTo(P[i]!.x, P[i]!.y);
          ctx.lineTo(P[j]!.x, P[j]!.y);
          ctx.stroke();
        }
      }
  }, [density, color, links, repel]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 6. Starfield (warp) ──────────────────────────────────────────────────── */

export interface StarfieldProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Stars. @default 300 */
  count?: number;
  /** Forward speed. @default 0.15 */
  speed?: number;
  color?: Tone;
}

export function Starfield({ count = 300, speed = 0.15, color = "--foreground", className, ...props }: StarfieldProps) {
  const rand = React.useMemo(() => mulberry32(9), []);
  const stars = React.useRef<{ x: number; y: number; z: number }[]>([]);
  const ref = useCanvasLayer(({ ctx, w, h, dt, color: col }) => {
    while (stars.current.length < count) stars.current.push({ x: rand() * 2 - 1, y: rand() * 2 - 1, z: rand() });
    const cx = w / 2;
    const cy = h / 2;
    const s = Math.max(w, h) * 0.6;
    for (const st of stars.current) {
      st.z -= speed * dt;
      if (st.z <= 0.02) Object.assign(st, { x: rand() * 2 - 1, y: rand() * 2 - 1, z: 1 });
      const px = cx + (st.x / st.z) * s * 0.3;
      const py = cy + (st.y / st.z) * s * 0.3;
      const r = (1 - st.z) * 1.8;
      ctx.fillStyle = col(color, Math.min(1, (1 - st.z) * 1.4));
      ctx.fillRect(px, py, r, r);
    }
  }, [count, speed, color]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 7. Noise / grain ─────────────────────────────────────────────────────── */

export interface NoiseProps extends React.HTMLAttributes<HTMLDivElement> {
  /** @default 0.08 */
  opacity?: number;
  /** Grain size: higher is finer. @default 0.8 */
  frequency?: number;
  /** Film-grain shimmer. @default false */
  animated?: boolean;
}

export function Noise({ opacity = 0.08, frequency = 0.8, animated = false, className, style, ...props }: NoiseProps) {
  const { active } = useBackground();
  const svg = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
  return (
    <div
      className={cn("absolute -inset-[50%] mix-blend-overlay", animated && "motion-safe:animate-[grain_calc(0.8s/var(--tempo,1))_steps(4)_infinite]", animated && !active && "[animation-play-state:paused]", className)}
      style={{ backgroundImage: svg, opacity, ...style }}
      {...props}
    >
      <style>{"@keyframes grain{0%{transform:translate(0,0)}25%{transform:translate(-5%,3%)}50%{transform:translate(4%,-4%)}75%{transform:translate(-3%,-2%)}100%{transform:translate(0,0)}}"}</style>
    </div>
  );
}

/* ── 8. Mesh gradient (drifting blurred blobs) ────────────────────────────── */

export interface MeshGradientProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Colour tokens for the blobs. */
  colors?: Tone[];
  /** Seconds per drift cycle. @default 18 */
  speed?: number;
  /** Blur in px. @default 80 */
  blur?: number;
}

export function MeshGradient({ colors = ["--chart-1", "--chart-2", "--primary", "--chart-4"], speed = 18, blur = 80, className, ...props }: MeshGradientProps) {
  const { active } = useBackground();
  const key = colors.join();
  // A fresh seeded stream per render input, so server and client place blobs identically.
  const blobs = React.useMemo(() => {
    const rand = mulberry32(21);
    return key.split(",").map((c, i) => ({ c, x: 15 + rand() * 60, y: 15 + rand() * 60, s: 40 + rand() * 30, d: i * -3 }));
  }, [key]);
  return (
    <div className={cn(fill, "overflow-hidden", className)} style={{ filter: `blur(${blur}px)` }} {...props}>
      {blobs.map((b, i) => (
        <div
          key={i}
          className={cn("absolute rounded-full opacity-70 motion-safe:animate-[mesh-drift_var(--mesh-speed)_ease-in-out_infinite_alternate]", !active && "[animation-play-state:paused]")}
          style={{ background: css(b.c), left: `${b.x}%`, top: `${b.y}%`, width: `${b.s}%`, height: `${b.s}%`, translate: "-50% -50%", animationDelay: `${b.d}s`, "--mesh-speed": `calc(${speed}s / var(--tempo, 1))` } as React.CSSProperties}
        />
      ))}
      <style>{"@keyframes mesh-drift{0%{transform:translate(0,0) scale(1)}33%{transform:translate(18%,-12%) scale(1.15)}66%{transform:translate(-14%,16%) scale(.9)}100%{transform:translate(10%,8%) scale(1.05)}}"}</style>
    </div>
  );
}

/* ── 9. Cursor spotlight ──────────────────────────────────────────────────── */

export interface CursorSpotlightProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Radius in px. @default 320 */
  size?: number;
  color?: Tone;
  /** @default 0.18 */
  opacity?: number;
}

/** A soft light that follows the pointer. Needs <Background interactive>. Sits centred when idle. */
export function CursorSpotlight({ size = 320, color = "--primary", opacity = 0.18, className, style, ...props }: CursorSpotlightProps) {
  return (
    <div
      className={cn(fill, "transition-[background] duration-(--duration-instant)", className)}
      style={{ background: `radial-gradient(${size}px circle at var(--bg-x, 50%) var(--bg-y, 30%), color-mix(in oklch, ${css(color)} ${opacity * 100}%, transparent), transparent 70%)`, ...style }}
      {...props}
    />
  );
}

/* ── 10. Light beams (falling lines on a guide grid) ──────────────────────── */

export interface LightBeamsProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Column spacing in px. @default 80 */
  spacing?: number;
  color?: Tone;
  /** Beams at once. @default 6 */
  count?: number;
}

export function LightBeams({ spacing = 80, color = "--primary", count = 6, className, ...props }: LightBeamsProps) {
  const rand = React.useMemo(() => mulberry32(13), []);
  const beams = React.useRef<{ col: number; y: number; v: number; len: number }[]>([]);
  const ref = useCanvasLayer(({ ctx, w, h, dt, color: col }) => {
    const cols = Math.max(1, Math.floor(w / spacing));
    ctx.strokeStyle = col("--foreground", 0.06);
    ctx.lineWidth = 1;
    for (let i = 1; i <= cols; i++) {
      ctx.beginPath();
      ctx.moveTo(i * spacing + 0.5, 0);
      ctx.lineTo(i * spacing + 0.5, h);
      ctx.stroke();
    }
    const spawn = () => ({ col: 1 + Math.floor(rand() * cols), y: -rand() * h, v: 120 + rand() * 200, len: 80 + rand() * 140 });
    while (beams.current.length < count) beams.current.push(spawn());
    for (const b of beams.current) {
      b.y += b.v * dt;
      const x = b.col * spacing + 0.5;
      const g = ctx.createLinearGradient(x, b.y - b.len, x, b.y);
      g.addColorStop(0, col(color, 0));
      g.addColorStop(1, col(color, 0.9));
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, b.y - b.len);
      ctx.lineTo(x, b.y);
      ctx.stroke();
      if (b.y - b.len > h) Object.assign(b, spawn());
    }
  }, [spacing, color, count]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 11. Rays (rotating conic light) ──────────────────────────────────────── */

export interface RaysProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of rays. @default 12 */
  rays?: number;
  color?: Tone;
  /** Where the light comes from. @default "top" */
  origin?: "top" | "center";
  /** Seconds per turn. @default 60 */
  speed?: number;
}

export function Rays({ rays = 12, color = "--primary", origin = "top", speed = 60, className, ...props }: RaysProps) {
  const { active } = useBackground();
  const c = `color-mix(in oklch, ${css(color)} 22%, transparent)`;
  const slice = 360 / rays;
  return (
    <div className={cn(fill, "overflow-hidden", className)} {...props}>
      <div
        className={cn("absolute aspect-square w-[220%] motion-safe:animate-[spin_var(--rays-speed)_linear_infinite]", origin === "top" ? "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" : "top-1/2 left-1/2 -translate-1/2", !active && "[animation-play-state:paused]")}
        style={{ background: `repeating-conic-gradient(from 0deg, ${c} 0deg ${slice * 0.35}deg, transparent ${slice * 0.35}deg ${slice}deg)`, maskImage: "radial-gradient(circle, #000 0%, transparent 60%)", WebkitMaskImage: "radial-gradient(circle, #000 0%, transparent 60%)", "--rays-speed": `calc(${speed}s / var(--tempo, 1))` } as React.CSSProperties}
      />
    </div>
  );
}

/* ── 12. Ripple (concentric pulses) ───────────────────────────────────────── */

export interface RippleProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Rings. @default 6 */
  rings?: number;
  /** Smallest ring in px. @default 120 */
  base?: number;
  color?: Tone;
}

export function Ripple({ rings = 6, base = 120, color = "--foreground", className, ...props }: RippleProps) {
  const { active } = useBackground();
  return (
    <div className={cn(fill, "flex items-center justify-center overflow-hidden", className)} {...props}>
      {Array.from({ length: rings }, (_, i) => (
        <div
          key={i}
          className={cn("absolute rounded-full border motion-safe:animate-[ripple_calc(3.2s/var(--tempo,1))_ease-in-out_infinite]", !active && "[animation-play-state:paused]")}
          style={{ width: base + i * 70, height: base + i * 70, borderColor: `color-mix(in oklch, ${css(color)} ${Math.max(4, 22 - i * 3)}%, transparent)`, background: `color-mix(in oklch, ${css(color)} ${Math.max(0, 5 - i)}%, transparent)`, animationDelay: `${i * 0.12}s` }}
        />
      ))}
      <style>{"@keyframes ripple{0%,100%{transform:scale(1)}50%{transform:scale(.94)}}"}</style>
    </div>
  );
}

/* ── 13. Guide lines (layout rails with travelling dots) ──────────────────── */

export interface GuideLinesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Vertical rails as % from the left. @default [12, 50, 88] */
  rails?: number[];
  color?: Tone;
  /** Animate a light travelling down each rail. @default true */
  pulse?: boolean;
}

export function GuideLines({ rails = [12, 50, 88], color = "--primary", pulse = true, className, ...props }: GuideLinesProps) {
  const { active } = useBackground();
  return (
    <div className={cn(fill, className)} {...props}>
      {rails.map((x, i) => (
        <div key={i} className="absolute inset-y-0 w-px overflow-hidden bg-[color-mix(in_oklch,var(--foreground)_10%,transparent)]" style={{ left: `${x}%` }}>
          {pulse && (
            <div
              className={cn("absolute inset-x-0 h-24 motion-safe:animate-[rail_calc(4s/var(--tempo,1))_var(--ease-standard)_infinite]", !active && "[animation-play-state:paused]")}
              style={{ background: `linear-gradient(to bottom, transparent, ${css(color)})`, animationDelay: `${i * 1.3}s`, top: "-6rem" }}
            />
          )}
        </div>
      ))}
      <style>{"@keyframes rail{to{transform:translateY(calc(100vh + 12rem))}}"}</style>
    </div>
  );
}

/* ── 14. Halftone wave (canvas dots modulated by a travelling wave) ───────── */

export interface HalftoneWaveProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Dot grid spacing in px. @default 14 */
  spacing?: number;
  color?: Tone;
  /** Swells dots near the pointer (needs <Background interactive>). @default true */
  interactive?: boolean;
}

export function HalftoneWave({ spacing = 14, color = "--foreground", interactive = true, className, ...props }: HalftoneWaveProps) {
  const ref = useCanvasLayer(({ ctx, w, h, t, pointer, color: col }) => {
    ctx.fillStyle = col(color, 0.35);
    for (let y = spacing / 2; y < h; y += spacing)
      for (let x = spacing / 2; x < w; x += spacing) {
        let v = (Math.sin(x * 0.012 + t * 1.2) + Math.sin(y * 0.018 - t * 0.8) + Math.sin((x + y) * 0.008 + t * 0.6)) / 3;
        if (interactive && pointer.x >= 0) v += Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 140) * 1.2;
        const r = Math.max(0, (v * 0.5 + 0.5) * spacing * 0.32);
        if (r < 0.3) continue;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
  }, [spacing, color, interactive]);
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 15. Fluid gradient (WebGL, domain-warped noise) ──────────────────────── */

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
// Original shader: value noise + two-step domain warp, blending four colours by warped fields.
const FRAG = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec3 c0,c1,c2,c3;uniform float seed,grain;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+seed)*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int k=0;k<4;k++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
void main(){vec2 uv=gl_FragCoord.xy/r;vec2 q=uv*vec2(r.x/r.y,1.)*1.6;
vec2 w=vec2(fbm(q+t*.05),fbm(q+vec2(5.2,1.3)-t*.04));
vec2 z=vec2(fbm(q+2.*w+vec2(1.7,9.2)+t*.03),fbm(q+2.*w+vec2(8.3,2.8)));
float a=smoothstep(.3,.7,fbm(q+3.*z));float b=smoothstep(.35,.75,z.x);float d=smoothstep(.4,.8,w.y);
vec3 col=mix(c0,c1,a);col=mix(col,c2,b*.85);col=mix(col,c3,d*.6);
col+= (h(gl_FragCoord.xy+t)-.5)*grain;gl_FragColor=vec4(col,1.);}`;

export interface FluidGradientProps extends React.CanvasHTMLAttributes<HTMLCanvasElement> {
  /** Four colour tokens or CSS colours. */
  colors?: [Tone, Tone, Tone, Tone];
  /** Flow speed multiplier. @default 1 */
  speed?: number;
  /** Changes the pattern. @default 1 */
  seed?: number;
  /** Film grain, 0–0.1. @default 0.03 */
  grain?: number;
}

/**
 * A slowly flowing multi-colour gradient drawn by a small WebGL shader (domain-warped noise).
 * Renders at reduced resolution and scales up (it is soft anyway), pauses off-screen, draws one still
 * frame under reduced motion, and falls back to MeshGradient where WebGL is unavailable.
 */
export function FluidGradient({ colors = ["--chart-1", "--primary", "--chart-2", "--chart-4"], speed = 1, seed = 1, grain = 0.03, className, ...props }: FluidGradientProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const { active, quality, tempo } = useBackground();
  const [failed, setFailed] = React.useState(false);
  const time = React.useRef(seed * 13.7);

  React.useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!canvas || !gl) return setFailed(true);
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setFailed(true);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (k: string) => gl.getUniformLocation(prog, k);

    // Resolve colour tokens to RGB through a probe element.
    const probe = document.createElement("span");
    canvas.parentElement?.appendChild(probe);
    const ctx2 = document.createElement("canvas").getContext("2d")!;
    colors.forEach((c, i) => {
      probe.style.color = css(c);
      ctx2.fillStyle = getComputedStyle(probe).color;
      ctx2.fillRect(0, 0, 1, 1);
      const d = ctx2.getImageData(0, 0, 1, 1).data;
      gl.uniform3f(u(`c${i}`), d[0]! / 255, d[1]! / 255, d[2]! / 255);
    });
    probe.remove();
    gl.uniform1f(u("seed"), seed);
    gl.uniform1f(u("grain"), grain);

    const scale = quality === "high" ? 0.75 : quality === "medium" ? 0.5 : 0.33;
    const size = () => {
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("r"), canvas.width, canvas.height);
    };
    const draw = () => {
      gl.uniform1f(u("t"), time.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    size();
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(canvas);
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      time.current += (Math.min(50, now - last) / 1000) * speed * tempo;
      last = now;
      draw();
    };
    if (active) raf = requestAnimationFrame(loop);
    else draw();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, quality, tempo, speed, seed, grain, colors.join()]);

  if (failed) return <MeshGradient colors={colors} />;
  return <canvas ref={ref} className={cn(fill, className)} {...props} />;
}

/* ── 16. AI glow (animated multi-colour edge light) ───────────────────────── */

export interface AIGlowProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Colour tokens around the rim. */
  colors?: Tone[];
  /** Rim thickness in px. @default 3 */
  thickness?: number;
  /** Outer blur in px. @default 24 */
  blur?: number;
  /** Seconds per rotation. @default 4 */
  speed?: number;
  /** Corner radius; inherit to match the parent. @default "inherit" */
  radius?: string;
}

/**
 * The "assistant is thinking" edge light: a rotating conic gradient around the rim with a soft outer
 * glow. Put it inside any `relative` element (card, input, the viewport). Static under reduced motion;
 * a plain gradient where `@property` is unsupported.
 */
export function AIGlow({ colors = ["--chart-1", "--primary", "--chart-2", "--chart-4", "--chart-5"], thickness = 3, blur = 24, speed = 4, radius = "inherit", className, style, ...props }: AIGlowProps) {
  const { active } = useBackground();
  const stops = [...colors, colors[0]!].map(css).join(", ");
  const ring = `conic-gradient(from var(--ai-angle), ${stops})`;
  const rim = { maskImage: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", WebkitMaskImage: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)", maskComposite: "exclude", WebkitMaskComposite: "xor" } as React.CSSProperties;
  const spin = cn("motion-safe:animate-[ai-spin_var(--ai-speed)_linear_infinite]", !active && "[animation-play-state:paused]");
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} style={{ borderRadius: radius, "--ai-speed": `calc(${speed}s / var(--tempo, 1))`, ...style } as React.CSSProperties} aria-hidden="true" {...props}>
      <div className={cn("absolute inset-0", spin)} style={{ borderRadius: radius, padding: thickness * 4, background: ring, filter: `blur(${blur}px)`, opacity: 0.55, ...rim }} />
      <div className={cn("absolute inset-0", spin)} style={{ borderRadius: radius, padding: thickness, background: ring, ...rim }} />
      <style>{"@property --ai-angle{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes ai-spin{to{--ai-angle:360deg}}"}</style>
    </div>
  );
}
