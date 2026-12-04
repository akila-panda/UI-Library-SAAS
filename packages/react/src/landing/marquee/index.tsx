"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useActive, useDirection, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";
import { duration as durations } from "@/lib/motion";

/* ----------------------------- fixed numbers ------------------------------ */
/** Fewest copies of the content that are ever rendered. */
const MIN_COPIES = 2;
/** Upper bound for the measured copy count (tiny content in a wide box). */
const MAX_COPIES = 24;
/** Shortest loop in seconds, so a huge `pixelsPerSecond` can never strobe. */
const MIN_LOOP_SECONDS = 0.5;
/** Fraction of a loop that each extra row is offset by, so rows never line up. */
const LANE_PHASE = 0.37;
/** Pointer travel in px before a press becomes a drag. */
const DRAG_THRESHOLD = 4;
/** Idle time in ms after a drag before autoplay eases back in. */
const IDLE_RESUME_MS = 1200;
/** Largest extra speed factor that scroll velocity can add. */
const MAX_BOOST = 3;
/** Extra speed factor per px/ms of page scroll velocity. */
const VELOCITY_GAIN = 0.8;
/** Longest frame step in ms, so a background tab never produces a jump. */
const MAX_FRAME_MS = 50;
/** Below this the rate counts as settled. */
const SETTLE = 0.002;
/** Below this px/ms the drag inertia counts as stopped. */
const INERTIA_STOP = 0.005;
/** Width of the extra edge fade shown while the strip rests ("breathing edges"). */
const REST_EDGE = "14%";
/** Time constants in ms (about a third of the token, so the move settles within it). */
const RATE_TAU = (durations.base * 1000) / 3;
const BOOST_TAU = (durations.slow * 1000) / 3;
const INERTIA_TAU = (durations.hero * 1000) / 2;

const INTERACTIVE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

/* --------------------------------- engine --------------------------------- */
interface Flags {
  active: boolean;
  userPaused: boolean;
  paused: boolean;
  hover: boolean;
  focus: boolean;
  dragging: boolean;
  pauseOnHover: boolean;
  /** Playback rate while hovered (0–1) when `durationOnHover` is set, else null. */
  hoverRate: number | null;
}

interface Engine {
  anims: Animation[];
  signs: number[];
  distance: number;
  loopMs: number;
  rate: number;
  boost: number;
  inertia: number;
  idleUntil: number;
  raf: number;
  timer: number;
  last: number;
  flags: Flags;
}

function createEngine(): Engine {
  return {
    anims: [],
    signs: [],
    distance: 0,
    loopMs: 0,
    rate: 1,
    boost: 0,
    inertia: 0,
    idleUntil: 0,
    raf: 0,
    timer: 0,
    last: 0,
    flags: {
      active: false,
      userPaused: false,
      paused: false,
      hover: false,
      focus: false,
      dragging: false,
      pauseOnHover: true,
      hoverRate: null,
    },
  };
}

function targetRate(e: Engine, now: number): number {
  const f = e.flags;
  if (!f.active || f.userPaused || f.paused || f.dragging || now < e.idleUntil) return 0;
  if (f.focus && f.pauseOnHover) return 0;
  if (f.hover) {
    if (f.hoverRate !== null) return f.hoverRate;
    if (f.pauseOnHover) return 0;
  }
  return 1;
}

/** Shifts every row by `px` along the axis, following the pointer. */
function moveBy(e: Engine, px: number) {
  if (e.distance <= 0 || e.loopMs <= 0) return;
  e.anims.forEach((a, i) => {
    const now = Number(a.currentTime ?? 0);
    const next = now + (e.signs[i] * px * e.loopMs) / e.distance;
    a.currentTime = ((next % e.loopMs) + e.loopMs) % e.loopMs;
  });
}

function tick(e: Engine, now: number) {
  e.raf = 0;
  const dt = e.last ? Math.min(MAX_FRAME_MS, now - e.last) : 0;
  e.last = now;
  const target = targetRate(e, now);
  if (!e.flags.active) e.rate = 0;
  else e.rate += (target - e.rate) * (1 - Math.exp(-dt / RATE_TAU));
  if (Math.abs(target - e.rate) < SETTLE) e.rate = target;
  e.boost *= Math.exp(-dt / BOOST_TAU);
  if (e.boost < SETTLE) e.boost = 0;
  if (e.inertia !== 0) {
    moveBy(e, e.inertia * dt);
    e.inertia *= Math.exp(-dt / INERTIA_TAU);
    if (Math.abs(e.inertia) < INERTIA_STOP) e.inertia = 0;
  }
  const effective = e.rate * (1 + e.boost);
  for (const a of e.anims) a.updatePlaybackRate(effective);
  const settled = e.rate === target && e.boost === 0 && e.inertia === 0;
  if (settled) e.last = 0;
  else e.raf = requestAnimationFrame((t) => tick(e, t));
}

function kick(e: Engine) {
  if (e.raf) return;
  e.last = 0;
  e.raf = requestAnimationFrame((t) => tick(e, t));
}

/* -------------------------------- component -------------------------------- */
export interface MarqueeProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "draggable"> {
  /** Scroll direction. Horizontal directions flip automatically in RTL. */
  direction?: "left" | "right" | "up" | "down";
  /** Seconds per loop. A loop is the longer of the content and the box, so speed stays steady as content changes. */
  speed?: number;
  /** Pause while hovered (fine pointers) or focused. With `durationOnHover` it slows instead of stopping. */
  pauseOnHover?: boolean;
  /** Fewest copies of the content. More are added automatically to cover twice the box. */
  repeat?: number;
  /** Fade the edges with a mask. */
  fade?: boolean;
  /** Space between items and copies (CSS length). */
  gap?: string;
  /** Force the pause button on or off. Default: on when the content is interactive or the loop is longer than 5 s. */
  showPauseButton?: boolean;
  pauseLabel?: string;
  playLabel?: string;
  /** Constant speed in px per second. Overrides `speed`, so speed stays the same at any width. */
  pixelsPerSecond?: number;
  /** Seconds per loop while hovered, compared with `speed`. Eases to a slower pace instead of stopping. */
  durationOnHover?: number;
  /** Number of rows (or columns for up/down), 1–3. Rows alternate direction. */
  rows?: 1 | 2 | 3;
  /** Speed up with page scroll velocity, then ease back. */
  velocity?: boolean;
  /** Drag along the axis with inertia. Autoplay returns after a short idle. */
  draggable?: boolean;
  /** Controlled pause from outside, for example a shared play/pause button. */
  paused?: boolean;
  /** Colour of the edge fade shown while resting. Match the surface behind the marquee. */
  fadeColor?: string;
}

export function Marquee({
  direction = "left",
  speed = 40,
  pauseOnHover = true,
  repeat,
  fade = true,
  gap = "1rem",
  showPauseButton,
  pauseLabel = "Pause",
  playLabel = "Play",
  pixelsPerSecond,
  durationOnHover,
  rows = 1,
  velocity = false,
  draggable = false,
  paused: pausedProp = false,
  fadeColor = "var(--background)",
  className,
  children,
  style,
  ...props
}: MarqueeProps) {
  const reduced = usePrefersReducedMotion();
  const vertical = direction === "up" || direction === "down";
  const reverse = direction === "right" || direction === "down";
  const rootRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const stripRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const engineRef = React.useRef<Engine | null>(null);
  const progressRef = React.useRef(0);
  const getEngine = () => (engineRef.current ??= createEngine());

  const dir = useDirection(rootRef);
  const active = useActive(rootRef);
  const rootSize = useResizeObserver(rootRef);
  const trackSize = useResizeObserver(trackRef);
  const [userPaused, setUserPaused] = React.useState(false);
  const [hover, setHover] = React.useState(false);
  const [focus, setFocus] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [interactive, setInteractive] = React.useState(false);
  const [gapPx, setGapPx] = React.useState(0);

  const laneCount = Math.min(3, Math.max(1, Math.round(rows)));
  const box = vertical ? rootSize.height : rootSize.width;
  const setLength = vertical ? trackSize.height : trackSize.width;
  const distance = setLength > 0 ? setLength + gapPx : 0;
  const minCopies = Math.max(MIN_COPIES, repeat ?? MIN_COPIES);
  const copies =
    distance > 0 && box > 0
      ? Math.min(MAX_COPIES, Math.max(minCopies, Math.ceil(box / distance) + 1, Math.ceil((2 * box) / distance)))
      : minCopies;
  const loopSeconds =
    distance <= 0
      ? 0
      : Math.max(
          MIN_LOOP_SECONDS,
          pixelsPerSecond && pixelsPerSecond > 0
            ? distance / pixelsPerSecond
            : (Math.max(1, speed) * distance) / (Math.max(box, setLength) + gapPx),
        );
  const loopMs = loopSeconds * 1000;
  const rtl = dir === "rtl";
  const positives = Array.from({ length: laneCount }, (_, i) => {
    const laneReverse = reverse !== (i % 2 === 1);
    return vertical ? laneReverse : laneReverse !== rtl;
  });
  const positivesKey = positives.join();

  // Row gap/column gap as resolved pixels: the distance between two copies is set length + gap.
  React.useEffect(() => {
    const strip = stripRefs.current[0];
    if (!strip) return;
    const cs = getComputedStyle(strip);
    setGapPx(parseFloat(vertical ? cs.rowGap : cs.columnGap) || 0);
  }, [gap, vertical, setLength, reduced]);

  React.useEffect(() => {
    setInteractive(!!trackRef.current?.querySelector(INTERACTIVE));
  }, [children, copies, reduced]);

  // One Web Animation per row; the engine eases its playback rate.
  React.useEffect(() => {
    const e = getEngine();
    const strips = stripRefs.current.slice(0, laneCount);
    if (reduced || distance <= 0 || loopMs <= 0 || strips.length === 0 || typeof strips[0]?.animate !== "function") {
      e.anims = [];
      return;
    }
    const axis = vertical ? "Y" : "X";
    const anims: Animation[] = [];
    strips.forEach((el, i) => {
      if (!el) return;
      const from = positives[i] ? -distance : 0;
      const to = positives[i] ? 0 : -distance;
      const a = el.animate(
        [
          { transform: `translate${axis}(${from}px)` },
          { transform: `translate${axis}(${to}px)` },
        ],
        { duration: loopMs, iterations: Infinity, easing: "linear" },
      );
      a.currentTime = ((progressRef.current + i * LANE_PHASE) % 1) * loopMs;
      anims.push(a);
    });
    e.anims = anims;
    e.signs = positives.slice(0, anims.length).map((p) => (p ? 1 : -1));
    e.distance = distance;
    e.loopMs = loopMs;
    kick(e);
    return () => {
      if (anims[0]) progressRef.current = (Number(anims[0].currentTime ?? 0) % loopMs) / loopMs;
      anims.forEach((a) => a.cancel());
      e.anims = [];
    };
    // positivesKey stands in for `positives`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, distance, loopMs, laneCount, vertical, positivesKey]);

  // Push React state into the engine.
  React.useEffect(() => {
    const e = getEngine();
    e.flags = {
      active,
      userPaused,
      paused: pausedProp,
      hover,
      focus,
      dragging,
      pauseOnHover,
      hoverRate: durationOnHover && durationOnHover > 0 ? Math.min(1, Math.max(1, speed) / durationOnHover) : null,
    };
    kick(e);
  }, [active, userPaused, pausedProp, hover, focus, dragging, pauseOnHover, durationOnHover, speed]);

  // Hover and focus, natively so any handlers passed in props stay intact.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced) return;
    const enter = (ev: PointerEvent) => {
      if (ev.pointerType === "mouse" || ev.pointerType === "pen") setHover(true);
    };
    const leave = () => setHover(false);
    const focusIn = () => setFocus(true);
    const focusOut = (ev: FocusEvent) => {
      if (!el.contains(ev.relatedTarget as Node | null)) setFocus(false);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
    };
  }, [reduced]);

  // Drag with inertia.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || reduced || !draggable) return;
    const e = getEngine();
    let drag: { id: number; start: number; last: number; time: number; v: number; moved: boolean } | null = null;
    let swallowClick = false;
    const pos = (ev: PointerEvent) => (vertical ? ev.clientY : ev.clientX);
    const down = (ev: PointerEvent) => {
      if (ev.pointerType === "mouse" && ev.button !== 0) return;
      swallowClick = false;
      drag = { id: ev.pointerId, start: pos(ev), last: pos(ev), time: performance.now(), v: 0, moved: false };
    };
    const move = (ev: PointerEvent) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const p = pos(ev);
      if (!drag.moved) {
        if (Math.abs(p - drag.start) < DRAG_THRESHOLD) return;
        drag.moved = true;
        el.setPointerCapture(ev.pointerId);
        e.inertia = 0;
        e.flags.dragging = true;
        setDragging(true);
        kick(e);
      }
      const now = performance.now();
      const d = p - drag.last;
      drag.v = drag.v * 0.6 + (d / Math.max(1, now - drag.time)) * 0.4;
      drag.last = p;
      drag.time = now;
      moveBy(e, d);
    };
    const up = (ev: PointerEvent) => {
      if (!drag || ev.pointerId !== drag.id) return;
      const done = drag;
      drag = null;
      if (!done.moved) return;
      if (el.hasPointerCapture(ev.pointerId)) el.releasePointerCapture(ev.pointerId);
      swallowClick = true;
      window.setTimeout(() => (swallowClick = false), 0);
      const now = performance.now();
      e.inertia = now - done.time > 100 ? 0 : done.v;
      e.idleUntil = now + IDLE_RESUME_MS;
      e.flags.dragging = false;
      setDragging(false);
      window.clearTimeout(e.timer);
      e.timer = window.setTimeout(() => kick(e), IDLE_RESUME_MS + 32);
      kick(e);
    };
    const click = (ev: MouseEvent) => {
      if (!swallowClick) return;
      ev.preventDefault();
      ev.stopPropagation();
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
      window.clearTimeout(e.timer);
    };
  }, [reduced, draggable, vertical]);

  // Speed follows page scroll velocity, clamped, and decays on its own.
  React.useEffect(() => {
    if (!velocity || reduced || !active) return;
    const e = getEngine();
    let lastY = window.scrollY;
    let lastT = performance.now();
    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const v = Math.abs(y - lastY) / Math.max(1, now - lastT);
      lastY = y;
      lastT = now;
      e.boost = Math.min(MAX_BOOST, Math.max(e.boost, v * VELOCITY_GAIN));
      kick(e);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [velocity, reduced, active]);

  React.useEffect(() => {
    const e = getEngine();
    return () => {
      cancelAnimationFrame(e.raf);
      window.clearTimeout(e.timer);
      e.raf = 0;
    };
  }, []);

  const vars = { "--ui-mq-gap": gap, "--ui-mq-fade": fadeColor } as React.CSSProperties;

  if (reduced) {
    // Static, wrapped, no clones and no scroll box.
    return (
      <div ref={rootRef} data-static="true" className={cn("ui-mq flex flex-wrap gap-(--ui-mq-gap)", className)} style={{ ...vars, ...style }} {...props}>
        {children}
      </div>
    );
  }

  const resting = userPaused || pausedProp || !active || (pauseOnHover && ((hover && durationOnHover === undefined) || focus));
  const hasButton = showPauseButton ?? (interactive || speed > 5 || pixelsPerSecond !== undefined);
  const maskDir = vertical ? "to bottom" : "to right";
  const mask = fade ? `linear-gradient(${maskDir}, transparent, currentColor 10%, currentColor 90%, transparent)` : undefined;
  const edge = "pointer-events-none absolute z-[1] from-(--ui-mq-fade) to-transparent";
  const edgeStyle: React.CSSProperties = {
    opacity: resting ? 1 : 0,
    transition: "opacity var(--duration-base) var(--ease-standard)",
  };

  return (
    <div
      ref={rootRef}
      data-resting={resting}
      data-dragging={dragging}
      className={cn("ui-mq relative", draggable && "cursor-grab", draggable && (vertical ? "touch-pan-x" : "touch-pan-y"), dragging && "cursor-grabbing select-none", className)}
      style={{ ...vars, ...style }}
      {...props}
    >
      <div
        className={cn("flex size-full gap-(--ui-mq-gap) overflow-hidden", vertical ? "flex-row" : "flex-col")}
        style={{ maskImage: mask, WebkitMaskImage: mask }}
      >
        {Array.from({ length: laneCount }, (_, lane) => (
          <div key={lane} className={cn("flex min-h-0 min-w-0 flex-1 overflow-hidden", vertical ? "flex-col" : "flex-row")}>
            <div
              ref={(el) => {
                stripRefs.current[lane] = el;
              }}
              data-ui-mq-strip=""
              data-lane={lane}
              dir="ltr"
              className={cn("flex shrink-0 gap-(--ui-mq-gap) will-change-transform", vertical ? "flex-col" : "flex-row")}
            >
              {Array.from({ length: copies }, (_, i) => {
                const clone = lane > 0 || i > 0;
                return (
                  <div
                    key={i}
                    ref={lane === 0 && i === 0 ? trackRef : undefined}
                    dir={dir}
                    aria-hidden={clone ? true : undefined}
                    inert={clone ? true : undefined}
                    className={cn("ui-mq-track flex shrink-0 gap-(--ui-mq-gap)", vertical ? "flex-col" : "flex-row")}
                  >
                    {children}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {fade ? (
        <>
          <span
            aria-hidden="true"
            data-edge="start"
            className={cn(edge, vertical ? "inset-x-0 top-0 bg-linear-to-b" : "inset-y-0 start-0 bg-linear-to-r rtl:bg-linear-to-l")}
            style={{ ...edgeStyle, [vertical ? "height" : "width"]: REST_EDGE }}
          />
          <span
            aria-hidden="true"
            data-edge="end"
            className={cn(edge, vertical ? "inset-x-0 bottom-0 bg-linear-to-t" : "inset-y-0 end-0 bg-linear-to-l rtl:bg-linear-to-r")}
            style={{ ...edgeStyle, [vertical ? "height" : "width"]: REST_EDGE }}
          />
        </>
      ) : null}
      {hasButton && (
        <button
          type="button"
          aria-pressed={userPaused}
          onClick={() => setUserPaused((p) => !p)}
          className="absolute end-2 top-2 z-10 rounded-md border border-border bg-background/80 px-2 py-1 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {userPaused ? playLabel : pauseLabel}
        </button>
      )}
    </div>
  );
}
