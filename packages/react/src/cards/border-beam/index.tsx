"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useActive, useDirection, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";
import { useTempo } from "@/components/ui/animated-button";
import { duration as durations } from "@/lib/motion";

/** Smallest wedge in degrees. */
const MIN_WEDGE = 6;
/** Largest wedge in degrees. A tiny element never becomes a full ring, and two beams never overlap. */
const MAX_WEDGE = 90;
/** The trail tail is this much longer than the beam wedge. */
const TRAIL_LENGTH = 1.5;
/** Width in degrees of the soft sweep of the `shine` variant. */
const SHINE_SPREAD = 120;
/** Phase offset in degrees of the second beam. */
const SECOND_BEAM_OFFSET = 180;
/** Shortest lap in seconds, as before. */
const MIN_LAP_SECONDS = 1;
/** Wedge used before the element is measured. */
const UNMEASURED_WEDGE = 40;

/* Registered once so the browser can interpolate the angle. Returns false where @property is unsupported. */
let angleSupported: boolean | null = null;
function registerAngle(): boolean {
  if (angleSupported !== null) return angleSupported;
  try {
    (CSS as unknown as { registerProperty(definition: object): void }).registerProperty({ name: "--ui-bb-angle", syntax: "<angle>", inherits: false, initialValue: "0deg" });
    angleSupported = true;
  } catch (err) {
    // Registered earlier (by another copy of this file) counts as supported.
    angleSupported = err instanceof DOMException && err.name === "InvalidModificationError";
  }
  return angleSupported;
}

export type BorderBeamVariant = "beam" | "shine" | "trail";
export type BorderBeamTrigger = "always" | "hover" | "focus";

export interface BorderBeamProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onAnimationEnd"> {
  /** Beam length along the border, in px. Used by `beam` and `trail`. */
  size?: number;
  /** Seconds per lap. */
  duration?: number;
  /** Colour at the head of the beam. */
  colorFrom?: string;
  /** Colour at the tail of the beam. */
  colorTo?: string;
  /** Border thickness in px. */
  borderWidth?: number;
  /** Seconds before the first lap starts. */
  delay?: number;
  /** Where the beam starts on the loop, 0–1 (stagger beams across a grid of cards). @default 0 */
  offset?: number;
  /** Travel the other way. Flips automatically in RTL. */
  reverse?: boolean;
  /** `beam` a soft wedge, `shine` a wide sweep driven by a registered angle, `trail` a comet with a fading tail. */
  variant?: BorderBeamVariant;
  /** One beam, or two in opposite phase. */
  beams?: 1 | 2;
  /** When it plays: always, while the parent is hovered or focused, or when the parent is keyboard-focused. */
  trigger?: BorderBeamTrigger;
  /** Run a single lap, then hide. */
  once?: boolean;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
}

function gradient(variant: BorderBeamVariant, wedge: number, from: string, to: string, angle: boolean): string {
  if (variant === "shine") {
    const s = SHINE_SPREAD;
    const start = angle ? "var(--ui-bb-angle)" : `${-s / 2}deg`;
    return `conic-gradient(from ${start}, transparent 0deg, ${to} ${s * 0.3}deg, ${from} ${s * 0.5}deg, ${to} ${s * 0.7}deg, transparent ${s}deg, transparent 360deg)`;
  }
  if (variant === "trail") {
    return `conic-gradient(from ${-wedge}deg, transparent 0deg, color-mix(in oklab, ${to} 25%, transparent) ${wedge * 0.45}deg, ${to} ${wedge * 0.8}deg, ${from} ${wedge * 0.98}deg, transparent ${wedge}deg, transparent 360deg)`;
  }
  return `conic-gradient(from ${-wedge}deg, transparent 0deg, ${to} ${wedge * 0.6}deg, ${from} ${wedge * 0.95}deg, transparent ${wedge}deg, transparent 360deg)`;
}

/** Place inside a parent that is `relative` and has a border radius. */
export function BorderBeam({
  size = 200,
  duration = 8,
  colorFrom = "var(--primary)",
  colorTo = "var(--ring)",
  borderWidth = 1.5,
  delay = 0,
  offset = 0,
  reverse = false,
  variant = "beam",
  beams = 1,
  trigger = "always",
  once = false,
  onAnimationStart,
  onAnimationComplete,
  className,
  style,
  ...props
}: BorderBeamProps) {
  const ringRef = React.useRef<HTMLDivElement>(null);
  const layerRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const animsRef = React.useRef<Animation[]>([]);
  const playRef = React.useRef(false);
  const startRef = React.useRef(onAnimationStart);
  const completeRef = React.useRef(onAnimationComplete);

  const reduced = usePrefersReducedMotion();
  const tempo = useTempo();
  const dir = useDirection(ringRef);
  const active = useActive(ringRef);
  const content = useResizeObserver(ringRef);

  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [touched, setTouched] = React.useState(false);
  const [lingering, setLingering] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [settled, setSettled] = React.useState(false);
  const [lap, setLap] = React.useState(0);
  const [angleMode, setAngleMode] = React.useState(false);

  const focusMode = trigger === "focus";
  const single = once || focusMode;
  const engaged = trigger === "always" || (trigger === "hover" && hovered) || focused || touched;
  const layerCount = beams === 2 ? 2 : 1;
  const lapSeconds = (focusMode ? durations.hero : Math.max(MIN_LAP_SECONDS, duration)) / tempo;

  const w = content.width + borderWidth * 2;
  const h = content.height + borderWidth * 2;
  const perimeter = 2 * (w + h);
  const baseWedge = perimeter ? (size / perimeter) * 360 : UNMEASURED_WEDGE;
  const wedge = Math.min(MAX_WEDGE, Math.max(MIN_WEDGE, variant === "trail" ? baseWedge * TRAIL_LENGTH : baseWedge));
  const diag = Math.ceil(Math.hypot(w, h));
  const useAngle = variant === "shine" && angleMode;

  const visible =
    trigger === "always" ? !done : trigger === "focus" ? engaged : engaged && !done;
  const showSettled = focusMode && settled;
  const play =
    active && !reduced && !showSettled && !done && (trigger === "always" || (focusMode ? engaged : engaged || lingering));

  React.useEffect(() => {
    startRef.current = onAnimationStart;
    completeRef.current = onAnimationComplete;
    playRef.current = play;
  });

  React.useEffect(() => {
    setAngleMode(variant === "shine" && registerAngle());
  }, [variant]);

  // Hover and keyboard focus on the parent; a tap on touch devices plays one lap.
  React.useEffect(() => {
    if (trigger === "always") return;
    const parent = ringRef.current?.parentElement;
    if (!parent) return;
    let timer = 0;
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerType === "pen") setHovered(true);
    };
    const leave = () => setHovered(false);
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      setTouched(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setTouched(false), (lapSeconds + delay) * 1000);
    };
    const focusIn = (e: FocusEvent) => {
      if ((e.target as Element).matches(":focus-visible")) setFocused(true);
    };
    const focusOut = (e: FocusEvent) => {
      if (!parent.contains(e.relatedTarget as Node | null)) setFocused(false);
    };
    parent.addEventListener("pointerenter", enter);
    parent.addEventListener("pointerleave", leave);
    parent.addEventListener("pointerdown", down);
    parent.addEventListener("focusin", focusIn);
    parent.addEventListener("focusout", focusOut);
    return () => {
      window.clearTimeout(timer);
      parent.removeEventListener("pointerenter", enter);
      parent.removeEventListener("pointerleave", leave);
      parent.removeEventListener("pointerdown", down);
      parent.removeEventListener("focusin", focusIn);
      parent.removeEventListener("focusout", focusOut);
    };
  }, [trigger, lapSeconds, delay]);

  // A new play starts a new lap; leaving resets the single-run state after the fade.
  React.useEffect(() => {
    if (trigger === "always") return;
    if (engaged) {
      setLap((n) => n + 1);
      setLingering(true);
      setDone(false);
      setSettled(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setLingering(false);
      setDone(false);
      setSettled(false);
    }, durations.base * 1000);
    return () => window.clearTimeout(timer);
  }, [trigger, engaged]);

  // One Web Animation per beam. Rotation by default, the registered angle for `shine`.
  const layersKey = `${variant}|${useAngle}|${layerCount}|${diag > 0}`;
  React.useEffect(() => {
    if (reduced || showSettled) return;
    const layers = layerRefs.current.slice(0, layerCount).filter((el): el is HTMLDivElement => !!el);
    if (!layers.length || typeof layers[0].animate !== "function") return;
    const backwards = reverse !== (dir === "rtl");
    const anims = layers.map((el, i) => {
      const from = i * SECOND_BEAM_OFFSET + offset * 360;
      const frames = useAngle
        ? [{ "--ui-bb-angle": `${from}deg` }, { "--ui-bb-angle": `${from + 360}deg` }]
        : [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${from + 360}deg)` }];
      return el.animate(frames, {
        duration: lapSeconds * 1000,
        delay: focusMode ? 0 : delay * 1000,
        iterations: single ? 1 : Infinity,
        direction: backwards ? "reverse" : "normal",
        easing: "linear",
        fill: "backwards",
      });
    });
    if (!playRef.current) anims.forEach((a) => a.pause());
    else if (single) startRef.current?.();
    if (single) {
      anims[0].onfinish = () => {
        if (focusMode) setSettled(true);
        else setDone(true);
        completeRef.current?.();
      };
    }
    animsRef.current = anims;
    return () => {
      anims.forEach((a) => {
        a.onfinish = null;
        a.cancel();
      });
      animsRef.current = [];
    };
  }, [reduced, showSettled, layersKey, layerCount, lapSeconds, delay, reverse, dir, single, focusMode, useAngle, lap, offset]);

  // Pause off screen, in hidden tabs, and when not triggered.
  React.useEffect(() => {
    animsRef.current.forEach((a) => (play ? a.play() : a.pause()));
  }, [play]);

  const state = reduced
    ? "static"
    : !visible
      ? "idle"
      : showSettled
        ? "settled"
        : done
          ? "done"
          : play
            ? "running"
            : "paused";

  const layers = Array.from({ length: layerCount }, (_, i) => {
    const background = gradient(variant, wedge, colorFrom, colorTo, useAngle);
    if (useAngle) {
      return (
        <div
          key={i}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          className="ui-bb-layer absolute inset-0"
          style={{ background }}
        />
      );
    }
    return (
      diag > 0 && (
        <div
          key={i}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          className="ui-bb-layer absolute inset-0 m-auto"
          style={{ width: diag, height: diag, background }}
        />
      )
    );
  });

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      data-variant={variant}
      data-trigger={trigger}
      data-state={state}
      data-mode={reduced ? "static" : useAngle ? "angle" : "rotate"}
      className={cn("ui-bb pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] forced-colors:hidden", className)}
      style={{
        padding: borderWidth,
        mask: "linear-gradient(currentColor 0 0) content-box, linear-gradient(currentColor 0 0)",
        WebkitMask: "linear-gradient(currentColor 0 0) content-box, linear-gradient(currentColor 0 0)",
        maskComposite: "exclude",
        WebkitMaskComposite: "xor",
        opacity: reduced ? (trigger === "always" || engaged ? 1 : 0) : visible ? 1 : 0,
        transition: "opacity var(--duration-base) var(--ease-standard)",
        ...style,
      }}
      {...props}
    >
      {reduced ? (
        <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${colorTo}, ${colorFrom})` }} />
      ) : showSettled ? (
        <div data-settled="" className="absolute inset-0" style={{ background: colorFrom }} />
      ) : (
        layers
      )}
    </div>
  );
}

/* ── BorderTrace: SVG stroke along the element's own rounded outline ──────── */
/* One measured <rect> (rx follows the element's radius, so pills, circles and squircle-ish cards work),
   pathLength=1, and stroke-dash segments moved by Web Animations. Covers effects a rotating gradient can't:
   progress, pointer follow, edge-only, N threads, and one-shot draws. Under forced colours the trace hides and
   the host's own system border remains; reduced motion freezes on the final frame. */

export type TraceVariant = "comet" | "halo" | "follow" | "progress" | "edge" | "ink" | "kumihimo" | "red-thread" | "kintsugi";

export interface BorderTraceProps extends React.HTMLAttributes<HTMLDivElement> {
  /** @default "comet" */
  variant?: TraceVariant;
  /** Stroke colour(s). Threads cycle through the list. @default ["var(--primary)", "var(--ring)"] */
  colors?: string[];
  /** Stroke width in px. @default 1.5 */
  width?: number;
  /** Seconds per lap (scaled by tempo). @default 4 */
  speed?: number;
  /** Segment length as a fraction of the perimeter (comet, halo). @default 0.18 */
  length?: number;
  /** Number of beams or threads (comet/halo: evenly spaced; kumihimo: woven). @default 1 */
  count?: number;
  /** Start position 0–1 to stagger cards. @default 0 */
  offset?: number;
  /** Progress 0–1 for `variant="progress"`; `undefined` = indeterminate loop. */
  progress?: number;
  /** "always", only while the parent is hovered/focused ("hover"), or once when scrolled into view ("in-view"). @default "always" */
  trigger?: "always" | "hover" | "in-view";
  /** Called when a one-shot draw (ink, red-thread, in-view, progress = 1) finishes. */
  onComplete?: () => void;
}

export function BorderTrace({ variant = "comet", colors = ["var(--primary)", "var(--ring)"], width = 1.5, speed = 4, length = 0.18, count = 1, offset = 0, progress, trigger = "always", onComplete, className, ...props }: BorderTraceProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const { width: w, height: h } = useResizeObserver(ref);
  const active = useActive(ref);
  const reduced = usePrefersReducedMotion();
  const tempo = useTempo();
  const [radius, setRadius] = React.useState(12);
  const [hover, setHover] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const [near, setNear] = React.useState<number | null>(null);
  const paths = React.useRef<(SVGRectElement | null)[]>([]);
  const id = React.useId().replace(/:/g, "");

  React.useLayoutEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const r = parseFloat(getComputedStyle(parent).borderTopLeftRadius) || 0;
    setRadius(r);
    if (trigger !== "hover" && variant !== "follow") return;
    const on = () => setHover(true);
    const off = () => (setHover(false), setNear(null));
    const move = (e: PointerEvent) => {
      if (variant !== "follow" || e.pointerType !== "mouse") return;
      const b = parent.getBoundingClientRect();
      const x = e.clientX - b.left;
      const y = e.clientY - b.top;
      // Project the pointer onto the perimeter: nearest edge, as a 0–1 position clockwise from top-left.
      const P = 2 * (b.width + b.height);
      const d = [y, b.width - x, b.height - y, x];
      const edge = d.indexOf(Math.min(...d));
      const pos = edge === 0 ? x : edge === 1 ? b.width + y : edge === 2 ? b.width + b.height + (b.width - x) : 2 * b.width + b.height + (b.height - y);
      setNear(pos / P);
    };
    parent.addEventListener("pointerenter", on);
    parent.addEventListener("pointerleave", off);
    parent.addEventListener("focusin", on);
    parent.addEventListener("focusout", off);
    parent.addEventListener("pointermove", move);
    return () => {
      parent.removeEventListener("pointerenter", on);
      parent.removeEventListener("pointerleave", off);
      parent.removeEventListener("focusin", on);
      parent.removeEventListener("focusout", off);
      parent.removeEventListener("pointermove", move);
    };
  }, [trigger, variant]);

  React.useEffect(() => {
    if (trigger === "in-view" && active) setSeen(true);
  }, [trigger, active]);

  const oneShot = variant === "ink" || variant === "red-thread" || trigger === "in-view";
  const threads = variant === "kumihimo" ? Math.max(3, count) : variant === "kintsugi" ? 1 : count;
  const running = active && !reduced && (trigger !== "hover" || hover) && (trigger !== "in-view" || seen);

  React.useEffect(() => {
    const els = paths.current.slice(0, threads + (variant === "halo" ? 1 : 0)).filter((e): e is SVGRectElement => !!e);
    if (!els.length || typeof els[0].animate !== "function" || !w) return;
    if (variant === "follow" || (variant === "progress" && progress !== undefined)) return;
    const done = () => onComplete?.();
    if (reduced) {
      if (oneShot) done();
      return;
    }
    if (!running) return;
    const lap = (speed * 1000) / tempo;
    const anims = els.map((el, i) => {
      if (oneShot) {
        // Draw the whole outline once (brush / thread), then hold.
        return el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: lap * 0.6, easing: variant === "ink" ? "cubic-bezier(0.6,0,0.2,1)" : "cubic-bezier(0.2,0,0,1)", fill: "forwards" });
      }
      if (variant === "kintsugi") return el.animate([{ strokeDashoffset: 0.3 }, { strokeDashoffset: -0.7 }], { duration: lap * 1.5, iterations: Infinity, easing: "ease-in-out" });
      const phase = variant === "kumihimo" ? i / threads + (i % 2 ? 0.07 : 0) : (i % threads) / threads;
      const start = -(offset + phase);
      const rate = variant === "kumihimo" ? 1 + (i % 3) * 0.08 * (i % 2 ? -1 : 1) : 1;
      return el.animate([{ strokeDashoffset: start }, { strokeDashoffset: start - 1 }], { duration: lap / rate, iterations: Infinity, easing: "linear" });
    });
    if (oneShot) anims[0]?.finished.then(done).catch(() => {});
    return () => anims.forEach((a) => (oneShot ? undefined : a.cancel()));
  }, [running, reduced, w, h, variant, threads, speed, tempo, offset, oneShot, progress, onComplete]);

  React.useEffect(() => {
    if (variant === "progress" && progress !== undefined && progress >= 1) onComplete?.();
  }, [variant, progress, onComplete]);

  if (!w || !h) return <div ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)} {...props} />;

  const inset = width / 2;
  const rx = Math.max(0, Math.min(radius - inset, (Math.min(w, h) - width) / 2));
  const rect = { x: inset, y: inset, width: w - width, height: h - width, rx, pathLength: 1 };
  const color = (i: number) => colors[i % colors.length]!;

  const dash = (() => {
    switch (variant) {
      case "progress":
        return progress === undefined ? { dasharray: `0.25 0.75`, offset: 0 } : { dasharray: `${progress} ${1 - progress + 0.0001}`, offset: 0 };
      case "follow":
        return { dasharray: `0.16 0.84`, offset: near === null ? 0 : -(near - 0.08) };
      case "edge":
        return { dasharray: `${length} ${1 - length}`, offset: 0 };
      case "ink":
      case "red-thread":
        return { dasharray: "1 1", offset: reduced || !oneShot ? 0 : 1 };
      case "kintsugi":
        return { dasharray: "0.06 0.04 0.12 0.09 0.03 0.07 0.1 0.05 0.08 0.36", offset: 0 };
      case "kumihimo":
        return { dasharray: `0.22 0.78`, offset: 0 };
      default:
        return { dasharray: `${length} ${1 - length}`, offset: -offset };
    }
  })();

  return (
    <div ref={ref} aria-hidden="true" className={cn("pointer-events-none absolute inset-0 forced-colors:hidden", className)} {...props}>
      <svg width={w} height={h} className="absolute inset-0 overflow-visible">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
            {colors.map((c, i) => (
              <stop key={i} offset={colors.length > 1 ? i / (colors.length - 1) : 0} stopColor={c} />
            ))}
          </linearGradient>
          {variant === "ink" && (
            <filter id={`${id}ink`}>
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="4" />
              <feDisplacementMap in="SourceGraphic" scale="2.2" />
            </filter>
          )}
        </defs>
        {/* Static base: kintsugi seam, or a faint track for progress/follow/red-thread. */}
        {(variant === "progress" || variant === "follow") && <rect {...rect} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={width} />}
        {variant === "kintsugi" && <rect {...rect} fill="none" stroke="#b8975a" strokeWidth={width} strokeDasharray={dash.dasharray} strokeLinecap="round" />}
        {variant === "halo" && <rect {...rect} fill="none" stroke={`url(#${id}g)`} strokeOpacity={0.25} strokeWidth={width * 6} strokeDasharray={dash.dasharray} strokeDashoffset={dash.offset} strokeLinecap="round" ref={(el) => { paths.current[threads] = el; }} />}
        {Array.from({ length: threads }, (_, i) => (
          <rect
            key={i}
            ref={(el) => {
              paths.current[i] = el;
            }}
            {...rect}
            fill="none"
            stroke={variant === "kintsugi" ? "#f3e2b3" : variant === "red-thread" ? "var(--destructive)" : variant === "kumihimo" ? color(i) : `url(#${id}g)`}
            strokeWidth={variant === "ink" ? width * 2.2 : variant === "kumihimo" || variant === "red-thread" ? Math.max(0.75, width * 0.6) : width}
            strokeLinecap="round"
            strokeDasharray={variant === "kintsugi" ? "0.05 0.95" : dash.dasharray}
            strokeDashoffset={variant === "kintsugi" ? 0.3 : dash.offset - (variant === "comet" || variant === "halo" ? i / threads : 0)}
            filter={variant === "ink" ? `url(#${id}ink)` : undefined}
            style={{
              transition: variant === "follow" || variant === "progress" ? `stroke-dashoffset calc(var(--duration-slow) * 1), stroke-dasharray var(--duration-slow) var(--ease-standard), opacity var(--duration-base)` : undefined,
              opacity: variant === "follow" ? (near === null ? 0 : 1) : 1,
            }}
          />
        ))}
      </svg>
    </div>
  );
}
