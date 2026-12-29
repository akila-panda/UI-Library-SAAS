"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, stagger } from "@/lib/motion";

export interface DotPatternProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Pattern shape. @default "dots" */
  pattern?: "dots" | "grid" | "cross" | "diagonal" | "checker" | "plus-dots";
  /** Distance between pattern cells, in px. @default 16 */
  gap?: number;
  /** Dot radius, or line thickness for grid and cross, in px. @default 1 */
  size?: number;
  /** Edge fade. "top" and "bottom" make the pattern vanish toward that edge. @default "radial" */
  fade?: "none" | "radial" | "top" | "bottom";
  /** Pulse a few random cells. Adds a small amount of JS; off by default. @default false */
  glow?: boolean;
}

const masks = {
  none: undefined,
  radial: "radial-gradient(ellipse at center, var(--foreground) 0%, transparent 75%)",
  top: "linear-gradient(to bottom, transparent 0%, var(--foreground) 80%)",
  bottom: "linear-gradient(to top, transparent 0%, var(--foreground) 80%)",
} as const;

function Glow({ svgRef, gap, size }: { svgRef: React.RefObject<SVGSVGElement | null>; gap: number; size: number }) {
  const reducedMotion = useReducedMotion();
  const inView = useInView(svgRef);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [grid, setGrid] = React.useState({ cols: 0, rows: 0 });

  React.useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const measure = () => setGrid({ cols: Math.floor(el.clientWidth / gap), rows: Math.floor(el.clientHeight / gap) });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [svgRef, gap]);

  const cells = React.useMemo(() => {
    const total = grid.cols * grid.rows;
    if (!total) return [];
    let seed = 1337;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    return Array.from({ length: Math.min(12, Math.ceil(total / 12)) }, () => ({
      cx: (Math.floor(next() * grid.cols) + 0.5) * gap,
      cy: (Math.floor(next() * grid.rows) + 0.5) * gap,
    }));
  }, [grid, gap]);

  if (reducedMotion) return null;
  const running = inView && tabVisible;

  return (
    <g className="fill-primary">
      {cells.map((c, i) => (
        <motion.circle
          key={i}
          cx={c.cx}
          cy={c.cy}
          r={Math.max(size * 1.8, 1.5)}
          initial={false}
          animate={running ? { opacity: [0, 1, 0] } : { opacity: 0 }}
          transition={
            running
              ? { duration: duration.hero * 4, ease: ease.standard, repeat: Infinity, delay: ((i * 7) % 10) * stagger.base * 10 }
              : { duration: 0 }
          }
        />
      ))}
    </g>
  );
}

export function DotPattern({ pattern = "dots", gap = 16, size = 1, fade = "radial", glow = false, className, style, ...props }: DotPatternProps) {
  const id = React.useId().replace(/:/g, "");
  const svgRef = React.useRef<SVGSVGElement>(null);
  const c = gap / 2;
  const arm = Math.min(Math.max(2, size * 2.5), c);
  const mask = masks[fade];

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full text-muted-foreground/40", className)}
      style={{ maskImage: mask, WebkitMaskImage: mask, ...style }}
      {...props}
    >
      <defs>
        <pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
          {pattern === "dots" ? <circle cx={c} cy={c} r={size} fill="currentColor" /> : null}
          {pattern === "grid" ? <path d={`M${size / 2} 0V${gap}M0 ${size / 2}H${gap}`} stroke="currentColor" strokeWidth={size} fill="none" /> : null}
          {pattern === "cross" ? <path d={`M${c - arm} ${c}H${c + arm}M${c} ${c - arm}V${c + arm}`} stroke="currentColor" strokeWidth={size} fill="none" /> : null}
          {pattern === "diagonal" ? <path d={`M0 ${gap}L${gap} 0M${-gap / 2} ${gap / 2}L${gap / 2} ${-gap / 2}M${gap / 2} ${gap * 1.5}L${gap * 1.5} ${gap / 2}`} stroke="currentColor" strokeWidth={size} fill="none" /> : null}
          {pattern === "checker" ? <path d={`M0 0H${gap / 2}V${gap / 2}H0ZM${gap / 2} ${gap / 2}H${gap}V${gap}H${gap / 2}Z`} fill="currentColor" opacity={0.35} /> : null}
          {pattern === "plus-dots" ? (
            <>
              <circle cx={c} cy={c} r={size} fill="currentColor" />
              <path d={`M0 0h${arm}M0 0v${arm}M${gap} ${gap}h${-arm}M${gap} ${gap}v${-arm}`} stroke="currentColor" strokeWidth={size} fill="none" />
            </>
          ) : null}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {glow ? <Glow svgRef={svgRef} gap={gap} size={size} /> : null}
    </svg>
  );
}
