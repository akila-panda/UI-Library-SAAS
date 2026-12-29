"use client";

import * as React from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import type { MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

/* ── 1. Typewriter ────────────────────────────────────────────────────────── */

export interface TypewriterProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Phrases typed in turn. */
  words: string[];
  /** Ms per typed character. @default 60 */
  typeSpeed?: number;
  /** Ms per deleted character. @default 30 */
  deleteSpeed?: number;
  /** Ms a finished phrase stays. @default 1600 */
  pause?: number;
  /** Loop forever, or stop on the last phrase. @default true */
  loop?: boolean;
  /** Cursor style. @default "bar" */
  cursor?: "bar" | "block" | "underscore" | "none";
}

/** Types, holds, deletes, repeats. Pauses off-screen. Screen readers get the full list once, not every keystroke. */
export function Typewriter({ words, typeSpeed = 60, deleteSpeed = 30, pause = 1600, loop = true, cursor = "bar", className, ...props }: TypewriterProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const live = useActive(ref);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [i, setI] = React.useState(0);
  const [len, setLen] = React.useState(0);
  const [deleting, setDeleting] = React.useState(false);
  const word = words[i % words.length] ?? "";
  const finished = !loop && i === words.length - 1 && len === word.length;

  React.useEffect(() => {
    if (!live || finished || words.length === 0) return;
    if (reduce) {
      // Whole phrases swap instead of typing.
      setLen(word.length);
      const t = setTimeout(() => setI((n) => (loop || n < words.length - 1 ? n + 1 : n)), pause / tempo);
      return () => clearTimeout(t);
    }
    let ms = (deleting ? deleteSpeed : typeSpeed) / tempo;
    if (!deleting && len === word.length) ms = pause / tempo;
    const t = setTimeout(() => {
      if (!deleting && len < word.length) setLen(len + 1);
      else if (!deleting) setDeleting(true);
      else if (len > 0) setLen(len - 1);
      else {
        setDeleting(false);
        setI((n) => n + 1);
      }
    }, ms);
    return () => clearTimeout(t);
  }, [live, reduce, finished, deleting, len, word, words.length, typeSpeed, deleteSpeed, pause, loop, tempo]);

  const caret = { bar: "w-[2px] h-[1.05em] translate-y-[0.12em]", block: "w-[0.6em] h-[1.05em] translate-y-[0.12em] opacity-70", underscore: "w-[0.6em] h-[2px]", none: "hidden" }[cursor];
  return (
    <span ref={ref} className={cn("inline-flex items-baseline", className)} {...props}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="whitespace-pre">
        {word.slice(0, len)}
      </span>
      <span aria-hidden="true" className={cn("ml-0.5 inline-block bg-current motion-safe:animate-[tw-blink_calc(1s/var(--tempo,1))_steps(1)_infinite]", caret)} />
      <style>{"@keyframes tw-blink{50%{opacity:0}}"}</style>
    </span>
  );
}

/* ── 2. Scramble ──────────────────────────────────────────────────────────── */

export interface TextScrambleProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** What starts it. @default "in-view" */
  trigger?: "in-view" | "hover" | "mount";
  /** Ms to resolve. @default 900 */
  duration?: number;
  /** Characters used while scrambling. */
  characters?: string;
}

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+-/<>";

/** Letters cycle through random glyphs and lock in left to right. Renders the real text first, so it is SSR-safe and readable. */
export function TextScramble({ children, trigger = "in-view", duration: ms = 900, characters = GLYPHS, className, onPointerEnter, ...props }: TextScrambleProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [text, setText] = React.useState(children);
  const raf = React.useRef(0);

  const run = React.useCallback(() => {
    if (reduce) return;
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const total = ms / tempo;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / total);
      const locked = Math.floor(p * children.length);
      setText(
        Array.from(children)
          .map((c, k) => (k < locked || c === " " ? c : characters[Math.floor(Math.random() * characters.length)]))
          .join(""),
      );
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [children, characters, ms, reduce, tempo]);

  React.useEffect(() => {
    if (trigger === "mount" || (trigger === "in-view" && inView)) run();
  }, [trigger, inView, run]);
  React.useEffect(() => () => cancelAnimationFrame(raf.current), []);

  return (
    <span
      ref={ref}
      aria-label={children}
      className={cn("inline-block font-mono tabular-nums", className)}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (trigger === "hover") run();
      }}
      {...props}
    >
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

/* ── 3. Shimmer ───────────────────────────────────────────────────────────── */

export interface TextShimmerProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Seconds per sweep. @default 2 */
  speed?: number;
  /** Band width as a % of the text. @default 30 */
  spread?: number;
}

/** A light band sweeps across the text (loading labels, "Thinking…"). Pauses off-screen; static under reduced motion. */
export function TextShimmer({ speed = 2, spread = 30, className, style, children, ...props }: TextShimmerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const live = useActive(ref);
  const tempo = useTempo();
  return (
    <span
      ref={ref}
      className={cn(
        "inline-block bg-clip-text text-transparent motion-safe:animate-[text-shimmer_var(--shimmer-speed)_linear_infinite]",
        "bg-[linear-gradient(90deg,var(--muted-foreground)_calc(50%-var(--shimmer-spread)),var(--foreground)_50%,var(--muted-foreground)_calc(50%+var(--shimmer-spread)))] bg-[length:250%_100%]",
        !live && "[animation-play-state:paused]",
        className,
      )}
      style={{ "--shimmer-speed": `${speed / tempo}s`, "--shimmer-spread": `${spread / 2}%`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
      <style>{"@keyframes text-shimmer{from{background-position:100% 0}to{background-position:0% 0}}"}</style>
    </span>
  );
}

/* ── 4. Highlight (marker sweep) ──────────────────────────────────────────── */

export interface TextHighlightProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Marker look. @default "marker" */
  variant?: "marker" | "underline" | "box" | "strike";
  /** Highlight colour. @default "var(--primary)" */
  color?: string;
  /** Seconds before it draws. @default 0 */
  delay?: number;
}

/** A marker sweeps behind (or under, around, through) the words when they scroll into view. Wraps across lines. */
export function TextHighlight({ variant = "marker", color = "var(--primary)", delay = 0, className, style, children, ...props }: TextHighlightProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const on = inView || reduce;
  const look = {
    marker: { backgroundImage: `linear-gradient(color-mix(in oklch, ${color} 30%, transparent), color-mix(in oklch, ${color} 30%, transparent))`, backgroundPosition: "0 85%", height: "60%" },
    underline: { backgroundImage: `linear-gradient(${color}, ${color})`, backgroundPosition: "0 100%", height: "0.12em" },
    strike: { backgroundImage: `linear-gradient(${color}, ${color})`, backgroundPosition: "0 55%", height: "0.1em" },
    box: { backgroundImage: `linear-gradient(color-mix(in oklch, ${color} 18%, transparent), color-mix(in oklch, ${color} 18%, transparent))`, backgroundPosition: "0 0", height: "100%" },
  }[variant];
  return (
    <span
      ref={ref}
      className={cn("[box-decoration-break:clone] bg-no-repeat px-0.5 [-webkit-box-decoration-break:clone]", variant === "box" && "rounded-sm", className)}
      style={{
        backgroundImage: look.backgroundImage,
        backgroundPosition: look.backgroundPosition,
        backgroundSize: `${on ? 100 : 0}% ${look.height}`,
        transition: reduce ? "none" : `background-size ${(duration.hero * 1.4) / tempo}s cubic-bezier(0.2,0,0,1) ${delay / tempo}s`,
        ...style,
      }}
      {...props}
    >
      {children}
    </span>
  );
}

/* ── 5. Scroll reveal (words light up as you scroll) ──────────────────────── */

export interface ScrollRevealTextProps extends Omit<React.HTMLAttributes<HTMLParagraphElement>, "children"> {
  children: string;
  /** Opacity of words not yet reached. @default 0.15 */
  dimOpacity?: number;
}

function RevealWord({ word, progress, range, dim }: { word: string; progress: MotionValue<number>; range: [number, number]; dim: number }) {
  const opacity = useTransform(progress, range, [dim, 1]);
  return (
    <motion.span className="inline-block whitespace-pre" style={{ opacity }}>
      {word}
    </motion.span>
  );
}

/** Each word brightens in reading order as the paragraph scrolls through the viewport. Fully visible under reduced motion. */
export function ScrollRevealText({ children, dimOpacity = 0.15, className, ...props }: ScrollRevealTextProps) {
  const ref = React.useRef<HTMLParagraphElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const words = children.split(/(\s+)/).filter(Boolean);
  const total = words.length;
  return (
    <p ref={ref} className={cn("text-pretty", className)} {...props}>
      {reduce
        ? children
        : words.map((w, k) => (/^\s+$/.test(w) ? <span key={k}>{w}</span> : <RevealWord key={k} word={w} progress={scrollYProgress} range={[k / total, (k + 1) / total]} dim={dimOpacity} />))}
    </p>
  );
}

/* ── 6. Hover wave (letters lift in sequence) ─────────────────────────────── */

export interface HoverWaveTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** Lift in em. @default 0.25 */
  lift?: number;
  /** Also swap colour while lifted. */
  color?: string;
}

/** On hover (or focus of a parent link), each letter hops in turn. Off under reduced motion. */
export function HoverWaveText({ children, lift = 0.25, color, className, ...props }: HoverWaveTextProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [n, setN] = React.useState(0);
  const chars = Array.from(children);
  return (
    <span aria-label={children} className={cn("inline-block whitespace-pre", className)} onPointerEnter={() => setN((v) => v + 1)} {...props}>
      {chars.map((c, i) => (
        <motion.span
          key={`${n}-${i}`}
          aria-hidden="true"
          className="inline-block"
          initial={false}
          animate={n && !reduce ? { y: [`0em`, `-${lift}em`, `0em`], color: color ? [null, color, null] : undefined } : undefined}
          transition={pace({ duration: duration.slow, ease: ease.standard, delay: i * 0.03 }, tempo)}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

/* ── 7. Line reveal (masked lines slide up, the classic headline reveal) ──── */

export interface LineRevealProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Lines separated by "\n". */
  children: string;
  as?: React.ElementType;
  /** Seconds between lines. @default 0.08 */
  stagger?: number;
  delay?: number;
}

/** Each line rises out of its own mask when it scrolls into view. */
export function LineReveal({ children, as: Tag = "h2", stagger = 0.08, delay = 0, className, ...props }: LineRevealProps) {
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  return (
    <Tag ref={ref} aria-label={children.replace(/\n/g, " ")} className={className} {...props}>
      {children.split("\n").map((line, i) => (
        <span key={i} aria-hidden="true" className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            initial={reduce ? { opacity: 0 } : { y: "110%", rotate: 2 }}
            animate={inView ? (reduce ? { opacity: 1 } : { y: "0%", rotate: 0 }) : undefined}
            transition={pace({ duration: reduce ? duration.fast : duration.hero, ease: [0.2, 0.8, 0.2, 1] as [number, number, number, number], delay: delay + i * stagger }, tempo)}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/* ── 8. Rolling text (hover rolls to a copy, per letter) ──────────────────── */

export interface RollingTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** Text revealed by the roll. Defaults to the same text. */
  hoverText?: string;
}

/** Nav-link favourite: on hover each letter rolls up to reveal its copy, left to right. Hover a parent `group` to trigger too. */
export function RollingText({ children, hoverText, className, ...props }: RollingTextProps) {
  const top = Array.from(children);
  const bottom = Array.from(hoverText ?? children);
  return (
    <span aria-label={children} className={cn("group/roll relative inline-flex overflow-hidden leading-[1.15]", className)} {...props}>
      {top.map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="relative inline-block whitespace-pre transition-transform duration-(--duration-slow) ease-(--ease-standard) group-hover/roll:-translate-y-full group-hover:-translate-y-full motion-reduce:transition-none"
          style={{ transitionDelay: `${i * 18}ms` }}
        >
          {c}
          <span className="absolute top-full left-0">{bottom[i] ?? ""}</span>
        </span>
      ))}
    </span>
  );
}

/* ── 9. Velocity marquee (big type that speeds with scroll) ───────────────── */

export interface VelocityMarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Base speed in % of one copy per second. @default 4 */
  baseVelocity?: number;
}

/** A band of oversized text drifting sideways; scrolling speeds it up and flips its direction. Pauses off-screen; still under reduced motion. */
export function VelocityMarquee({ children, baseVelocity = 4, className, ...props }: VelocityMarqueeProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const live = useActive(ref);
  const reduce = usePrefersReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const v = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(v, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
  const dir = React.useRef(1);
  useAnimationFrame((_, delta) => {
    if (!live || reduce) return;
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    let next = x.get() + dir.current * baseVelocity * (delta / 1000) * (1 + Math.abs(f));
    next = ((next % 50) + 50) % 50; // wrap within one copy (two copies = 100%)
    x.set(next);
  });
  const tx = useTransform(x, (val) => `-${val}%`);
  return (
    <div ref={ref} className={cn("overflow-hidden whitespace-nowrap", className)} {...props}>
      <motion.div className="inline-flex" style={{ x: tx }}>
        <span className="pr-[0.5em]">{children}</span>
        <span aria-hidden="true" className="pr-[0.5em]">
          {children}
        </span>
      </motion.div>
    </div>
  );
}

/* ── 10. Glitch ───────────────────────────────────────────────────────────── */

export interface GlitchTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** "always" loops; "hover" glitches while hovered. @default "hover" */
  trigger?: "always" | "hover";
}

/** RGB-split copies jitter and slice. Uses brand ring/primary colours. Off under reduced motion. */
export function GlitchText({ children, trigger = "hover", className, ...props }: GlitchTextProps) {
  const anim = "motion-safe:animate-[glitch-a_0.6s_steps(2)_infinite]";
  const animB = "motion-safe:animate-[glitch-b_0.5s_steps(2)_infinite]";
  const on = trigger === "always" ? "" : "[animation-play-state:paused] group-hover/glitch:[animation-play-state:running]";
  const vis = trigger === "always" ? "opacity-80" : "opacity-0 group-hover/glitch:opacity-80";
  return (
    <span className={cn("group/glitch relative inline-block", className)} {...props}>
      {children}
      <span aria-hidden="true" className={cn("absolute inset-0 text-[var(--ring)] mix-blend-screen", vis, anim, on)}>
        {children}
      </span>
      <span aria-hidden="true" className={cn("absolute inset-0 text-[var(--primary)] mix-blend-screen", vis, animB, on)}>
        {children}
      </span>
      <style>
        {"@keyframes glitch-a{0%{clip-path:inset(10% 0 60% 0);transform:translate(-2px,-1px)}50%{clip-path:inset(60% 0 10% 0);transform:translate(2px,1px)}100%{clip-path:inset(30% 0 40% 0);transform:translate(-1px,0)}}@keyframes glitch-b{0%{clip-path:inset(70% 0 5% 0);transform:translate(2px,1px)}50%{clip-path:inset(5% 0 75% 0);transform:translate(-2px,-1px)}100%{clip-path:inset(40% 0 30% 0);transform:translate(1px,0)}}"}
      </style>
    </span>
  );
}

/* ── 11. Circular text (rotating badge) ───────────────────────────────────── */

export interface CircularTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Text around the ring; repeat it with "•" separators for a full loop. */
  children: string;
  /** Diameter in px. @default 120 */
  size?: number;
  /** Seconds per turn. @default 14 */
  speed?: number;
  /** Speeds up while hovered. @default true */
  hoverBoost?: boolean;
  /** Content in the middle (an icon or arrow). */
  center?: React.ReactNode;
}

/** The awwwards "scroll down" badge: text on a circle that turns slowly. Pauses off-screen; still under reduced motion. */
export function CircularText({ children, size = 120, speed = 14, hoverBoost = true, center, className, ...props }: CircularTextProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const live = useActive(ref);
  const id = React.useId();
  const r = size / 2 - 10;
  return (
    <div ref={ref} aria-label={children} role="img" className={cn("group/circ relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }} {...props}>
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className={cn("absolute inset-0 motion-safe:animate-spin", hoverBoost && "group-hover/circ:[animation-duration:calc(var(--circ-speed)/3)]", !live && "[animation-play-state:paused]")}
        style={{ animationDuration: `calc(${speed}s / var(--tempo, 1))`, "--circ-speed": `calc(${speed}s / var(--tempo, 1))` } as React.CSSProperties}
        aria-hidden="true"
      >
        <defs>
          <path id={id} d={`M ${size / 2},${size / 2} m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`} />
        </defs>
        <text className="fill-current text-[11px] font-medium tracking-[0.2em] uppercase">
          <textPath href={`#${id}`} textLength={2 * Math.PI * r - 2}>
            {children}
          </textPath>
        </text>
      </svg>
      {center}
    </div>
  );
}

/* ── 12. Proximity text (letters react to the cursor) ─────────────────────── */

export interface ProximityTextProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  children: string;
  /** Influence radius in px. @default 90 */
  radius?: number;
  /** Max scale at the cursor. @default 1.35 */
  maxScale?: number;
}

/** Letters near the pointer swell and brighten, like a lens sliding across the word. Fine pointers only; still on touch or reduced motion. */
export function ProximityText({ children, radius = 90, maxScale = 1.35, className, ...props }: ProximityTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const px = useMotionValue(-9999);
  const py = useMotionValue(-9999);
  const chars = Array.from(children);
  return (
    <span
      ref={ref}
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
      {chars.map((c, i) => (
        <ProximityChar key={i} char={c} px={px} py={py} radius={radius} maxScale={maxScale} />
      ))}
    </span>
  );
}

function ProximityChar({ char, px, py, radius, maxScale }: { char: string; px: MotionValue<number>; py: MotionValue<number>; radius: number; maxScale: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const near = useTransform(() => {
    const el = ref.current;
    if (!el || px.get() < -9000) return 0;
    const b = el.getBoundingClientRect();
    const d = Math.hypot(px.get() - (b.left + b.width / 2), py.get() - (b.top + b.height / 2));
    return Math.max(0, 1 - d / radius);
  });
  const smooth = useSpring(near, { stiffness: 400, damping: 30 });
  const scale = useTransform(smooth, (n) => 1 + (maxScale - 1) * n);
  const opacity = useTransform(smooth, (n) => 0.55 + 0.45 * n);
  return (
    <motion.span ref={ref} aria-hidden="true" className="inline-block origin-bottom" style={{ scale, opacity }}>
      {char}
    </motion.span>
  );
}

/* ── 13. Outline fill (stroke text that floods on hover) ──────────────────── */

export interface OutlineFillTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Fill direction. @default "left" */
  from?: "left" | "bottom";
}

/** Outlined display type; hovering floods it with solid colour from one side. */
export function OutlineFillText({ from = "left", className, children, ...props }: OutlineFillTextProps) {
  return (
    <span className={cn("group/fill relative inline-block text-transparent [-webkit-text-stroke:1.5px_currentColor]", className)} {...props}>
      {children}
      <span
        aria-hidden="true"
        className={cn(
          "absolute inset-0 text-current [-webkit-text-stroke:0] transition-[clip-path] duration-(--duration-hero) ease-(--ease-standard) motion-reduce:transition-none [color:currentColor]",
          from === "left" ? "[clip-path:inset(0_100%_0_0)] group-hover/fill:[clip-path:inset(0_0_0_0)]" : "[clip-path:inset(100%_0_0_0)] group-hover/fill:[clip-path:inset(0_0_0_0)]",
        )}
        style={{ WebkitTextFillColor: "currentColor" }}
      >
        {children}
      </span>
    </span>
  );
}

/* ── 14. Spotlight text (a lit circle follows the cursor) ─────────────────── */

/** Dim text with a bright circle that follows the pointer, revealing a gradient underneath. Static and fully lit on touch or reduced motion. */
export function SpotlightText({ className, children, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  const reduce = usePrefersReducedMotion();
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  return (
    <span
      className={cn("relative inline-block text-foreground/25", reduce && "text-foreground", className)}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        setPos({ x: e.clientX - b.left, y: e.clientY - b.top });
      }}
      onPointerLeave={() => setPos(null)}
      {...props}
    >
      {children}
      {!reduce && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,var(--primary),var(--ring))] bg-clip-text text-transparent transition-opacity duration-(--duration-base)"
          style={{
            opacity: pos ? 1 : 0,
            WebkitMaskImage: pos ? `radial-gradient(110px circle at ${pos.x}px ${pos.y}px, #000 35%, transparent 100%)` : undefined,
            maskImage: pos ? `radial-gradient(110px circle at ${pos.x}px ${pos.y}px, #000 35%, transparent 100%)` : undefined,
          }}
        >
          {children}
        </span>
      )}
    </span>
  );
}

/* ── 15. Fancy link (underline styles) ────────────────────────────────────── */

export interface FancyLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** @default "slide" */
  variant?: "slide" | "grow-center" | "swap" | "highlight";
}

/** Text links with crafted hovers: slide in from left / out to right, grow from centre, swap underline, or a rising highlight. */
export function FancyLink({ variant = "slide", className, children, ...props }: FancyLinkProps) {
  const line = "pointer-events-none absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-(--duration-slow) ease-(--ease-standard) motion-reduce:transition-none";
  return (
    <a className={cn("group/link relative inline-block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", variant === "highlight" && "px-0.5", className)} {...props}>
      {variant === "highlight" && (
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[0.15em] bg-primary/30 transition-[height] duration-(--duration-base) ease-(--ease-standard) group-hover/link:h-full group-focus-visible/link:h-full motion-reduce:transition-none" />
      )}
      {children}
      {variant === "slide" && <span aria-hidden="true" className={cn(line, "origin-right scale-x-0 group-hover/link:origin-left group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100")} />}
      {variant === "grow-center" && <span aria-hidden="true" className={cn(line, "scale-x-0 group-hover/link:scale-x-100 group-focus-visible/link:scale-x-100")} />}
      {variant === "swap" && (
        <>
          <span aria-hidden="true" className={cn(line, "origin-right opacity-40 delay-150 group-hover/link:scale-x-0 group-hover/link:delay-0")} />
          <span aria-hidden="true" className={cn(line, "origin-left scale-x-0 group-hover/link:scale-x-100 group-hover/link:delay-150")} />
        </>
      )}
    </a>
  );
}

/* ── 16. Image / video text (media clipped to the letters) ────────────────── */

export interface MediaTextProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Image URL, or any CSS background (gradient). */
  src?: string;
  /** Slowly pans the media. Pauses off-screen; still under reduced motion. @default true */
  pan?: boolean;
}

/** Big display type filled with an image or gradient that slowly drifts. */
export function MediaText({ src, pan = true, className, style, children, ...props }: MediaTextProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const live = useActive(ref);
  const bg = src ? (src.includes("gradient(") ? src : `url(${src})`) : "linear-gradient(120deg,var(--chart-1),var(--primary),var(--ring),var(--chart-2),var(--chart-1))";
  return (
    <span
      ref={ref}
      className={cn("inline-block bg-clip-text bg-[length:200%_200%] bg-center text-transparent", pan && "motion-safe:animate-[media-pan_calc(12s/var(--tempo,1))_ease-in-out_infinite_alternate]", !live && "[animation-play-state:paused]", className)}
      style={{ backgroundImage: bg, ...style }}
      {...props}
    >
      {children}
      <style>{"@keyframes media-pan{from{background-position:0% 30%}to{background-position:100% 70%}}"}</style>
    </span>
  );
}
