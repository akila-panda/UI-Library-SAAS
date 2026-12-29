"use client";

import * as React from "react";
import { motion, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { mulberry32, useActive, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";
import { duration, pace } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

type Bezier = [number, number, number, number];
const OUT: Bezier = [0.2, 0.8, 0.2, 1];

/* ── 1. Variable weight (axis morph) ──────────────────────────────────────── */

export interface VariableWeightTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** Weight at rest and at peak (variable fonts render every step). @default [300, 900] */
  weights?: [number, number];
  /** "hover": letters near the pointer swell; "wave": a weight wave loops through the word; "scroll": the word thickens as it scrolls through view. @default "hover" */
  mode?: "hover" | "wave" | "scroll";
  /** Influence radius in px for hover mode. @default 120 */
  radius?: number;
}

/** Animates font weight per letter. Needs a variable font (Inter, Geist, etc. are). Static at the rest weight under reduced motion. */
export function VariableWeightText({ children, weights = [300, 900], mode = "hover", radius = 120, className, ...props }: VariableWeightTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const live = useActive(ref);
  const px = useMotionValue(-9999);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const chars = Array.from(children);
  return (
    <span
      ref={ref}
      aria-label={children}
      className={cn("inline-block whitespace-pre", className)}
      style={{ fontWeight: weights[0] }}
      onPointerMove={(e) => mode === "hover" && !reduce && e.pointerType === "mouse" && px.set(e.clientX)}
      onPointerLeave={() => px.set(-9999)}
      {...props}
    >
      {chars.map((c, i) => (
        <WeightChar key={i} char={c} i={i} n={chars.length} mode={reduce ? "none" : mode} weights={weights} px={px} radius={radius} progress={scrollYProgress} live={live} />
      ))}
    </span>
  );
}

function WeightChar({ char, i, n, mode, weights, px, radius, progress, live }: { char: string; i: number; n: number; mode: string; weights: [number, number]; px: MotionValue<number>; radius: number; progress: MotionValue<number>; live: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [lo, hi] = weights;
  const near = useTransform(() => {
    if (mode === "scroll") return Math.min(1, Math.max(0, progress.get() * 1.6 - 0.3 - (i / n) * 0.3));
    if (mode !== "hover" || px.get() < -9000 || !ref.current) return 0;
    const b = ref.current.getBoundingClientRect();
    return Math.max(0, 1 - Math.abs(px.get() - (b.left + b.width / 2)) / radius);
  });
  const smooth = useSpring(near, { stiffness: 300, damping: 30 });
  const weight = useTransform(smooth, (v) => Math.round(lo + (hi - lo) * v));
  if (mode === "wave")
    return (
      <motion.span
        aria-hidden="true"
        className="inline-block"
        animate={live ? { fontWeight: [lo, hi, lo] } : { fontWeight: lo }}
        transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, delay: (i / n) * 0.8, repeatDelay: 0.6 }}
      >
        {char}
      </motion.span>
    );
  return (
    <motion.span ref={ref} aria-hidden="true" className="inline-block" style={{ fontWeight: mode === "none" ? lo : weight }}>
      {char}
    </motion.span>
  );
}

/* ── 2. Tracking reveal ───────────────────────────────────────────────────── */

export interface TrackingRevealProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Letter-spacing it starts from, in em. @default 0.5 */
  from?: number;
  /** Letter-spacing it settles at, in em. @default -0.02 */
  to?: number;
}

/** Letters start wide apart and blurred, then pull together into tight display tracking on view (900 ms). Fade only under reduced motion. */
export function TrackingReveal({ from = 0.5, to = -0.02, className, children, ...props }: TrackingRevealProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  return (
    <motion.span
      ref={ref}
      className={cn("inline-block whitespace-nowrap", className)}
      initial={reduce ? { opacity: 0 } : { opacity: 0, letterSpacing: `${from}em`, filter: "blur(6px)" }}
      animate={inView ? (reduce ? { opacity: 1 } : { opacity: 1, letterSpacing: `${to}em`, filter: "blur(0px)" }) : undefined}
      transition={pace({ duration: reduce ? duration.fast : 0.9, ease: OUT }, tempo)}
      {...(props as object)}
    >
      {children}
    </motion.span>
  );
}

/* ── 3. Split-flap ────────────────────────────────────────────────────────── */

export interface SplitFlapProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Current text. Changing it flips each cell to the new character. */
  children: string;
  /** Ms per flip. @default 45 */
  flipSpeed?: number;
  /** Characters each cell cycles through. */
  characters?: string;
}

const FLAP = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-";

/** Departure-board cells: each character flips through the alphabet to its target, one flap at a time. Jumps straight to the text under reduced motion. */
export function SplitFlap({ children, flipSpeed = 45, characters = FLAP, className, ...props }: SplitFlapProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const target = children.toUpperCase();
  const [shown, setShown] = React.useState(target);
  React.useEffect(() => {
    if (reduce) return setShown(target);
    const t = setInterval(() => {
      setShown((cur) => {
        const len = Math.max(cur.length, target.length);
        let done = true;
        const next = Array.from({ length: len }, (_, k) => {
          const want = target[k] ?? " ";
          const have = cur[k] ?? " ";
          if (have === want) return have;
          done = false;
          const at = characters.indexOf(have);
          return characters[(at + 1) % characters.length] ?? want;
        }).join("");
        if (done) clearInterval(t);
        return done ? target : next;
      });
    }, flipSpeed / tempo);
    return () => clearInterval(t);
  }, [target, reduce, flipSpeed, characters, tempo]);
  return (
    <span aria-label={children} role="text" className={cn("inline-flex gap-[0.12em] font-mono", className)} {...props}>
      {Array.from(shown).map((c, i) => (
        <span key={i} aria-hidden="true" className="relative inline-flex h-[1.5em] w-[1.1em] items-center justify-center overflow-hidden rounded-[0.15em] bg-foreground text-background tabular-nums">
          <motion.span key={c} initial={reduce ? false : { rotateX: -90 }} animate={{ rotateX: 0 }} transition={{ duration: (flipSpeed / 1000) * 0.9, ease: "easeOut" }} className="origin-top">
            {c}
          </motion.span>
          <span className="absolute inset-x-0 top-1/2 h-px bg-background/40" />
        </span>
      ))}
    </span>
  );
}

/* ── 4. Sliced text ───────────────────────────────────────────────────────── */

/** The word is cut along its middle; on hover the top half slides one way and the bottom the other (300 ms). Hover a parent `group` to trigger too. */
export function SlicedText({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  const half = "absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-standard) motion-reduce:transition-none";
  return (
    <span className={cn("group/slice relative inline-block", className)} {...props}>
      <span className="invisible">{children}</span>
      <span aria-hidden="true" className={cn(half, "[clip-path:inset(0_0_50%_0)] group-hover/slice:-translate-x-[0.08em] group-hover/slice:-translate-y-[0.04em] group-hover:-translate-x-[0.08em]")}>
        {children}
      </span>
      <span aria-hidden="true" className={cn(half, "[clip-path:inset(50%_0_0_0)] group-hover/slice:translate-x-[0.08em] group-hover/slice:translate-y-[0.04em] group-hover:translate-x-[0.08em]")}>
        {children}
      </span>
      <span className="sr-only">{children}</span>
    </span>
  );
}

/* ── 5. Repel letters ─────────────────────────────────────────────────────── */

export interface RepelTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** Push radius in px. @default 100 */
  radius?: number;
  /** Max push in px. @default 24 */
  strength?: number;
}

/** Letters are pushed away from the pointer and spring back. Fine pointers only; still on touch or reduced motion. */
export function RepelText({ children, radius = 100, strength = 24, className, ...props }: RepelTextProps) {
  const reduce = usePrefersReducedMotion();
  const px = useMotionValue(-9999);
  const py = useMotionValue(-9999);
  return (
    <span
      aria-label={children}
      className={cn("inline-block whitespace-pre", className)}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        px.set(e.clientX);
        py.set(e.clientY);
      }}
      onPointerLeave={() => {
        px.set(-9999);
        py.set(-9999);
      }}
      {...props}
    >
      {Array.from(children).map((c, i) => (
        <RepelChar key={i} char={c} px={px} py={py} radius={radius} strength={strength} />
      ))}
    </span>
  );
}

function RepelChar({ char, px, py, radius, strength }: { char: string; px: MotionValue<number>; py: MotionValue<number>; radius: number; strength: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const push = (axis: "x" | "y") => () => {
    const el = ref.current;
    if (!el || px.get() < -9000) return 0;
    const b = el.getBoundingClientRect();
    // Measure from the letter's resting centre (minus its current push) so the push does not feed back on itself.
    const cx = b.left + b.width / 2 - ((el.dataset.dx && Number(el.dataset.dx)) || 0);
    const cy = b.top + b.height / 2 - ((el.dataset.dy && Number(el.dataset.dy)) || 0);
    const dx = cx - px.get();
    const dy = cy - py.get();
    const d = Math.hypot(dx, dy) || 1;
    const f = Math.max(0, 1 - d / radius) * strength;
    return axis === "x" ? (dx / d) * f : (dy / d) * f;
  };
  const x = useSpring(useTransform(push("x")), { stiffness: 260, damping: 14 });
  const y = useSpring(useTransform(push("y")), { stiffness: 260, damping: 14 });
  React.useEffect(() => {
    const ux = x.on("change", (v) => ref.current && (ref.current.dataset.dx = String(v)));
    const uy = y.on("change", (v) => ref.current && (ref.current.dataset.dy = String(v)));
    return () => {
      ux();
      uy();
    };
  }, [x, y]);
  return (
    <motion.span ref={ref} aria-hidden="true" className="inline-block" style={{ x, y }}>
      {char}
    </motion.span>
  );
}

/* ── 6. Stroke draw ───────────────────────────────────────────────────────── */

export interface StrokeDrawTextProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  children: string;
  /** Seconds to draw. @default 2 */
  drawDuration?: number;
  /** Fill in solid after drawing. @default true */
  fillAfter?: boolean;
  /** Font size in the SVG's own units. @default 80 */
  fontSize?: number;
}

/** The letters' outlines draw on like a pen, then fill. Sized to its text; shows filled instantly under reduced motion. */
export function StrokeDrawText({ children, drawDuration = 2, fillAfter = true, fontSize = 80, className, ...props }: StrokeDrawTextProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const textRef = React.useRef<SVGTextElement>(null);
  const [box, setBox] = React.useState({ w: children.length * fontSize * 0.6, h: fontSize * 1.2 });
  React.useLayoutEffect(() => {
    const b = textRef.current?.getBBox();
    if (b?.width) setBox({ w: b.width + 8, h: b.height + 8 });
  }, [children, fontSize]);
  const on = inView || reduce;
  return (
    <svg ref={ref} role="img" aria-label={children} viewBox={`0 0 ${box.w} ${box.h}`} className={cn("h-auto max-w-full overflow-visible", className)} {...props}>
      <motion.text
        ref={textRef}
        x="4"
        y={box.h * 0.78}
        fontSize={fontSize}
        className="font-[inherit] font-bold"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeDasharray={1000}
        initial={reduce ? false : { strokeDashoffset: 1000, fillOpacity: 0 }}
        animate={on ? { strokeDashoffset: 0, fillOpacity: fillAfter ? 1 : 0 } : undefined}
        fill="currentColor"
        transition={{ strokeDashoffset: { duration: drawDuration / tempo, ease: "easeInOut" }, fillOpacity: { duration: duration.slow / tempo, delay: (drawDuration * 0.85) / tempo } }}
      >
        {children}
      </motion.text>
    </svg>
  );
}

/* ── 7. Distort reveal (SVG turbulence settles) ───────────────────────────── */

/** Text arrives warped by turbulence and settles clean as it enters view (900 ms). Plain fade under reduced motion. */
export function DistortText({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const id = React.useId().replace(/:/g, "");
  const scale = useMotionValue(reduce ? 0 : 60);
  React.useEffect(() => {
    if (!inView || reduce) return;
    const start = performance.now();
    const total = 900 / tempo;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / total);
      scale.set(60 * (1 - p) ** 3);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduce, tempo, scale]);
  return (
    <motion.span
      ref={ref}
      className={cn("inline-block", className)}
      style={{ filter: reduce ? undefined : `url(#${id})` }}
      initial={{ opacity: 0 }}
      animate={inView ? { opacity: 1 } : undefined}
      transition={{ duration: reduce ? duration.fast : duration.slow }}
      {...(props as object)}
    >
      {!reduce && (
        <svg aria-hidden="true" className="absolute h-0 w-0">
          <filter id={id}>
            <feTurbulence type="fractalNoise" baseFrequency="0.02 0.08" numOctaves="2" seed="3" />
            <motion.feDisplacementMap in="SourceGraphic" scale={scale} />
          </filter>
        </svg>
      )}
      {children}
    </motion.span>
  );
}

/* ── 8. Pixel dissolve ────────────────────────────────────────────────────── */

export interface PixelRevealTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Grid columns × rows of blocks. @default [16, 4] */
  grid?: [number, number];
  /** Seed for the block order (stable across renders). @default 7 */
  seed?: number;
}

/** Blocks covering the text vanish in a seeded random order on view (600 ms), like a mosaic resolving. Fade under reduced motion. */
export function PixelRevealText({ grid = [16, 4], seed = 7, className, children, ...props }: PixelRevealTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [cols, rows] = grid;
  const order = React.useMemo(() => {
    const r = mulberry32(seed);
    return Array.from({ length: cols * rows }, () => r());
  }, [cols, rows, seed]);
  return (
    <span ref={ref} className={cn("relative inline-block", className)} {...props}>
      <motion.span className="inline-block" initial={{ opacity: reduce ? 0 : 1 }} animate={inView ? { opacity: 1 } : undefined}>
        {children}
      </motion.span>
      {!reduce && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${cols},1fr)`, gridTemplateRows: `repeat(${rows},1fr)` }}>
          {order.map((o, k) => (
            <motion.span key={k} className="bg-background" initial={{ opacity: 1 }} animate={inView ? { opacity: 0 } : undefined} transition={{ duration: 0.01, delay: (o * 0.6) / tempo }} />
          ))}
        </span>
      )}
    </span>
  );
}

/* ── 9. Echo (ghost trail on scroll) ──────────────────────────────────────── */

export interface EchoTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Number of outlined echoes. @default 3 */
  echoes?: number;
}

/** Outlined copies trail behind the text while the page scrolls, then catch up and fade. Still under reduced motion. */
export function EchoText({ echoes = 3, className, children, ...props }: EchoTextProps) {
  const reduce = usePrefersReducedMotion();
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { stiffness: 200, damping: 40 });
  return (
    <span className={cn("relative inline-block", className)} {...props}>
      {!reduce &&
        Array.from({ length: echoes }, (_, k) => <Echo key={k} k={k + 1} n={echoes} v={v}>{children}</Echo>)}
      <span className="relative">{children}</span>
    </span>
  );
}

function Echo({ k, n, v, children }: { k: number; n: number; v: MotionValue<number>; children: React.ReactNode }) {
  const y = useTransform(v, (val) => Math.max(-60, Math.min(60, (-val / 40) * k)));
  const opacity = useTransform(v, (val) => Math.min(1, Math.abs(val) / 600) * (1 - k / (n + 1)));
  return (
    <motion.span aria-hidden="true" className="absolute inset-0 text-transparent [-webkit-text-stroke:1px_currentColor]" style={{ y, opacity }}>
      {children}
    </motion.span>
  );
}

/* ── 10. Fit-to-width + scroll stretch ────────────────────────────────────── */

export interface FitTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: string;
  /** Stretch vertically as it scrolls through view. @default false */
  stretch?: boolean;
  /** Max vertical scale when stretching. @default 1.6 */
  maxStretch?: number;
}

/** Sizes one line of display type to exactly fill its container; optionally squashes and stretches with scroll. */
export function FitText({ children, stretch = false, maxStretch = 1.6, className, ...props }: FitTextProps) {
  const wrap = React.useRef<HTMLDivElement>(null);
  const measure = React.useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const [size, setSize] = React.useState(64);
  const fit = React.useCallback(() => {
    const w = wrap.current?.clientWidth;
    const m = measure.current?.offsetWidth;
    if (w && m) setSize((s) => Math.floor((s * w) / m));
  }, []);
  const { width } = useResizeObserver(wrap);
  React.useLayoutEffect(fit, [children, fit, width]);
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start end", "end start"] });
  const scaleY = useTransform(scrollYProgress, [0, 0.5, 1], [1, maxStretch, 1]);
  return (
    <div ref={wrap} className={cn("w-full overflow-hidden leading-[0.85]", className)} {...props}>
      <span ref={measure} aria-hidden="true" className="invisible absolute whitespace-nowrap" style={{ fontSize: size }}>
        {children}
      </span>
      <motion.span className="block origin-top whitespace-nowrap" style={{ fontSize: size, scaleY: stretch && !reduce ? scaleY : 1 }}>
        {children}
      </motion.span>
    </div>
  );
}

/* ── 11. 3D scroll lines ──────────────────────────────────────────────────── */

export interface Scroll3DTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Lines separated by "\n". */
  children: string;
  /** Max tilt in degrees. @default 60 */
  tilt?: number;
}

/** Each line tilts back in perspective and flattens as it reaches the middle of the viewport, like a rolling credits drum. Flat under reduced motion. */
export function Scroll3DText({ children, tilt = 60, className, ...props }: Scroll3DTextProps) {
  const reduce = usePrefersReducedMotion();
  return (
    <div className={cn("[perspective:900px]", className)} {...props}>
      {children.split("\n").map((line, i) => (
        <Line3D key={i} tilt={reduce ? 0 : tilt}>
          {line}
        </Line3D>
      ))}
    </div>
  );
}

function Line3D({ tilt, children }: { tilt: number; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [tilt, 0, -tilt]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.65, 1], [0.15, 1, 1, 0.15]);
  return (
    <motion.div ref={ref} className="origin-center" style={{ rotateX, opacity: tilt ? opacity : 1 }}>
      {children}
    </motion.div>
  );
}

/* ── 12. Text on a path ───────────────────────────────────────────────────── */

export interface PathTextProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  children: string;
  /** SVG path in a 1000×200 box. Defaults to a soft wave. */
  d?: string;
  /** "scroll" slides the text along the path as you scroll; "loop" drifts forever. @default "scroll" */
  drive?: "scroll" | "loop";
}

/** Text riding an SVG curve, slid along it by scroll or time. Pauses off-screen; still under reduced motion. */
export function PathText({ children, d = "M0,120 C200,20 350,20 500,100 S800,180 1000,80", drive = "scroll", className, ...props }: PathTextProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const live = useActive(ref as unknown as React.RefObject<HTMLElement | null>);
  const reduce = usePrefersReducedMotion();
  const id = React.useId();
  const { scrollYProgress } = useScroll({ target: ref as unknown as React.RefObject<HTMLElement | null>, offset: ["start end", "end start"] });
  const scrollOffset = useTransform(scrollYProgress, [0, 1], ["-40%", "60%"]);
  return (
    <svg ref={ref} viewBox="0 0 1000 200" role="img" aria-label={children} className={cn("w-full overflow-visible", className)} {...props}>
      <path id={id} d={d} fill="none" />
      <text className="fill-current text-[44px] font-semibold tracking-tight">
        {drive === "scroll" || reduce ? (
          <motion.textPath href={`#${id}`} startOffset={reduce ? "5%" : scrollOffset}>
            {children}
          </motion.textPath>
        ) : (
          <motion.textPath href={`#${id}`} initial={{ startOffset: "-60%" }} animate={live ? { startOffset: "100%" } : undefined} transition={{ duration: 14, ease: "linear", repeat: Infinity }}>
            {children}
          </motion.textPath>
        )}
      </text>
    </svg>
  );
}

/* ── 13. Footer wordmark ──────────────────────────────────────────────────── */

export interface FooterWordmarkProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: string;
}

/** An edge-to-edge brand name that rises from behind the footer edge as you reach the end of the page. Shown in place under reduced motion. */
export function FooterWordmark({ children, className, ...props }: FooterWordmarkProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], ["70%", "0%"]);
  return (
    <div ref={ref} className={cn("overflow-hidden", className)} {...props}>
      <motion.div style={{ y: reduce ? 0 : y }}>
        <FitText className="font-black tracking-[-0.04em]">{children}</FitText>
      </motion.div>
    </div>
  );
}

/* ── 14. Stat ticker (odometer) ───────────────────────────────────────────── */

export interface OdometerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Value to show. Changing it rolls each digit. */
  value: number;
  /** Intl number format options (currency, compact, decimals). */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

/** Each digit rolls on its own column to the new value, staggered right to left, when in view or when `value` changes. Jumps under reduced motion. */
export function Odometer({ value, format, locale = "en-US", className, ...props }: OdometerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const text = new Intl.NumberFormat(locale, format).format(inView ? value : 0);
  const chars = Array.from(text);
  return (
    <span ref={ref} aria-label={new Intl.NumberFormat(locale, format).format(value)} role="text" className={cn("inline-flex overflow-hidden tabular-nums leading-none", className)} {...props}>
      {chars.map((c, i) =>
        /\d/.test(c) ? (
          <span key={chars.length - i} aria-hidden="true" className="relative inline-block h-[1em] overflow-hidden">
            <span className="invisible">0</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col"
              initial={false}
              animate={{ y: `-${Number(c) * 10}%` }}
              transition={reduce ? { duration: 0 } : pace({ duration: 1.2, ease: OUT, delay: (chars.length - 1 - i) * 0.06 }, tempo)}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="h-[1em]">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        ) : (
          <span key={`s${chars.length - i}`} aria-hidden="true">
            {c}
          </span>
        ),
      )}
    </span>
  );
}

