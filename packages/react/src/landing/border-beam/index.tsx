"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/* Transform-only: a masked conic gradient rotates behind the border ring. */
const CSS = `
@keyframes ui-bb{to{transform:rotate(360deg)}}
.ui-bb-layer{animation-name:ui-bb;animation-timing-function:linear;animation-iteration-count:infinite;animation-direction:var(--ui-bb-dir)}
.ui-bb-layer:dir(rtl){animation-direction:var(--ui-bb-dir-rtl)}
.ui-bb[data-paused="true"] .ui-bb-layer{animation-play-state:paused}
`;

export interface BorderBeamProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Beam length along the border, in px. */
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
  className,
  style,
  ...props
}: BorderBeamProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [dims, setDims] = React.useState({ w: 0, h: 0 });
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      setDims({ w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (reduced) return () => ro.disconnect();
    let inView = true;
    let visible = !document.hidden;
    const sync = () => setPaused(!(inView && visible));
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const onVis = () => {
      visible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [reduced]);

  const perimeter = 2 * (dims.w + dims.h);
  const wedge = perimeter ? Math.min(180, Math.max(6, (size / perimeter) * 360)) : 40;
  const diag = Math.ceil(Math.hypot(dims.w, dims.h));

  return (
    <>
      <style>{CSS}</style>
      <div
        ref={ref}
        aria-hidden="true"
        data-paused={paused}
        className={cn("ui-bb pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]", className)}
        style={{
          padding: borderWidth,
          mask: "linear-gradient(currentColor 0 0) content-box, linear-gradient(currentColor 0 0)",
          WebkitMask: "linear-gradient(currentColor 0 0) content-box, linear-gradient(currentColor 0 0)",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
          ...style,
        }}
        {...props}
      >
        {reduced ? (
          <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${colorTo}, ${colorFrom})` }} />
        ) : (
          diag > 0 && (
            <div
              className="ui-bb-layer absolute inset-0 m-auto"
              style={
                {
                  width: diag,
                  height: diag,
                  background: `conic-gradient(from ${-wedge}deg, transparent 0deg, ${colorTo} ${wedge * 0.6}deg, ${colorFrom} ${wedge * 0.95}deg, transparent ${wedge}deg, transparent 360deg)`,
                  animationDuration: `${Math.max(1, duration)}s`,
                  animationDelay: `${delay}s`,
                  "--ui-bb-dir": reverse ? "reverse" : "normal",
                  "--ui-bb-dir-rtl": reverse ? "normal" : "reverse",
                } as React.CSSProperties
              }
            />
          )
        )}
      </div>
    </>
  );
}
