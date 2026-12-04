"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { useActive, useDirection, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";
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
  const lapSeconds = focusMode ? durations.hero : Math.max(MIN_LAP_SECONDS, duration);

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
      const from = i * SECOND_BEAM_OFFSET;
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
  }, [reduced, showSettled, layersKey, layerCount, lapSeconds, delay, reverse, dir, single, focusMode, useAngle, lap]);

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
      className={cn("ui-bb pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]", className)}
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
