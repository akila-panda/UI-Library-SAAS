"use client";

import * as React from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { cn } from "@/lib/utils";
import { useTempo } from "@/components/ui/animated-button";

type ElRef = React.RefObject<HTMLElement | null>;

export interface AnimatedBeamProps extends Omit<React.SVGAttributes<SVGSVGElement>, "children"> {
  /** Positioned (non-static) ancestor that holds both elements. The beam is drawn inside it. */
  containerRef: ElRef;
  /** Element the beam starts from. */
  fromRef: ElRef;
  /** Element the beam travels to. */
  toRef: ElRef;
  /** Vertical bend of the path, in px. Negative bends upward. @default 0 */
  curvature?: number;
  /** Seconds per sweep. @default 3 */
  duration?: number;
  /** Beam tail colour. @default "var(--primary)" */
  gradientStart?: string;
  /** Beam head colour. @default "var(--ring)" */
  gradientStop?: string;
  /** Travel from `toRef` to `fromRef`. @default false */
  reverse?: boolean;
  /** Draw the path as dots. @default false */
  dotted?: boolean;
  /** Seconds before the first sweep (stagger several beams). @default 0 */
  delay?: number;
  /** Pause between sweeps, in seconds. @default 0 */
  repeatDelay?: number;
}

interface Geo {
  w: number;
  h: number;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
}

export function AnimatedBeam({
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  duration = 3,
  gradientStart = "var(--primary)",
  gradientStop = "var(--ring)",
  reverse = false,
  dotted = false,
  delay = 0,
  repeatDelay = 0,
  className,
  ...props
}: AnimatedBeamProps) {
  const tempo = useTempo();
  const id = React.useId().replace(/:/g, "");
  const svgRef = React.useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(svgRef);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [geo, setGeo] = React.useState<Geo | null>(null);
  const t = useMotionValue(0);
  const controls = React.useRef<AnimationPlaybackControls | null>(null);
  const running = inView && tabVisible;
  const runningRef = React.useRef(running);
  runningRef.current = running;

  // Path from element centres, relative to the container. Recomputed on any size change.
  React.useEffect(() => {
    const measure = () => {
      const c = containerRef.current;
      const f = fromRef.current;
      const to = toRef.current;
      if (!c || !f || !to) return;
      const cr = c.getBoundingClientRect();
      const fr = f.getBoundingClientRect();
      const tr = to.getBoundingClientRect();
      setGeo({
        w: cr.width,
        h: cr.height,
        sx: fr.left - cr.left + fr.width / 2,
        sy: fr.top - cr.top + fr.height / 2,
        ex: tr.left - cr.left + tr.width / 2,
        ey: tr.top - cr.top + tr.height / 2,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    [containerRef.current, fromRef.current, toRef.current].forEach((el) => el && ro.observe(el));
    window.addEventListener("resize", measure);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [containerRef, fromRef, toRef]);

  const horizontal = geo ? Math.abs(geo.ex - geo.sx) >= Math.abs(geo.ey - geo.sy) : true;
  const forward = geo ? (horizontal ? geo.ex >= geo.sx : geo.ey >= geo.sy) !== reverse : true;
  const [lo, hi] = geo ? (horizontal ? [Math.min(geo.sx, geo.ex), Math.max(geo.sx, geo.ex)] : [Math.min(geo.sy, geo.ey), Math.max(geo.sy, geo.ey)]) : [0, 0];
  const strip = Math.max(40, (hi - lo) * 0.35);

  // The beam is a gradient strip sliding across a mask of the path: only transform animates.
  React.useEffect(() => {
    if (!geo || reducedMotion) return;
    const [a, b] = forward ? [lo - strip, hi] : [hi, lo - strip];
    const anim = animate(t, [a, b], { duration: duration / tempo, ease: "linear", repeat: Infinity, delay: delay / tempo, repeatDelay: repeatDelay / tempo });
    if (!runningRef.current) anim.pause();
    controls.current = anim;
    return () => anim.stop();
  }, [geo, reducedMotion, forward, lo, hi, strip, duration, delay, repeatDelay, tempo, t]);

  React.useEffect(() => {
    if (running) controls.current?.play();
    else controls.current?.pause();
  }, [running]);

  const d = geo ? `M${geo.sx},${geo.sy} Q${(geo.sx + geo.ex) / 2},${(geo.sy + geo.ey) / 2 + curvature} ${geo.ex},${geo.ey}` : "";
  const dash = dotted ? "1 6" : undefined;
  const g = horizontal ? { x1: forward ? 0 : 1, x2: forward ? 1 : 0, y1: 0, y2: 0 } : { x1: 0, x2: 0, y1: forward ? 0 : 1, y2: forward ? 1 : 0 };

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      fill="none"
      width={geo?.w ?? 0}
      height={geo?.h ?? 0}
      viewBox={`0 0 ${geo?.w ?? 0} ${geo?.h ?? 0}`}
      className={cn("pointer-events-none absolute start-0 top-0 overflow-visible", className)}
      {...props}
    >
      {geo ? (
        <>
          <path d={d} className="stroke-border" strokeWidth={2} strokeLinecap="round" strokeDasharray={dash} />
          {reducedMotion ? null : (
            <>
              <defs>
                <linearGradient id={`${id}-g`} {...g}>
                  <stop offset="0" stopColor={gradientStart} stopOpacity={0} />
                  <stop offset="0.5" stopColor={gradientStart} />
                  <stop offset="0.85" stopColor={gradientStop} />
                  <stop offset="1" stopColor={gradientStop} stopOpacity={0} />
                </linearGradient>
                <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={0} y={0} width={geo.w} height={geo.h} style={{ maskType: "alpha" }}>
                  <path d={d} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeDasharray={dash} />
                </mask>
              </defs>
              <g mask={`url(#${id}-m)`}>
                {horizontal ? (
                  <motion.rect x={0} y={0} width={strip} height={geo.h} fill={`url(#${id}-g)`} style={{ x: t }} />
                ) : (
                  <motion.rect x={0} y={0} width={geo.w} height={strip} fill={`url(#${id}-g)`} style={{ y: t }} />
                )}
              </g>
            </>
          )}
        </>
      ) : null}
    </svg>
  );
}

const icons = [
  "M4 6h16v12H4zM4 7l8 6 8-6",
  "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  "M5 6h14v9H9l-4 4z",
  "M7 3h8l4 4v14H7zM15 3v4h4",
  "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3Zm0 0v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6",
  "M13 2 4 14h7l-1 8 9-12h-7z",
];
const labels = ["Email", "Calendar", "Chat", "Files", "Database", "Automation"];
const curves = [-50, 0, 50, -50, 0, 50];

function Node({ children, className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("z-10 flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm", className)} {...props}>
      {children}
    </div>
  );
}

export interface IntegrationsHubProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Seconds per sweep. @default 3 */
  duration?: number;
  dotted?: boolean;
  reverse?: boolean;
}

/** Preset: a centre logo connected to six app nodes. */
export function IntegrationsHub({ duration = 3, dotted = false, reverse = false, className, ...props }: IntegrationsHubProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const centerRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useMemo(() => Array.from({ length: 6 }, () => React.createRef<HTMLDivElement>()), []);
  const icon = (i: number) => (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={labels[i]}>
      <path d={icons[i]} />
    </svg>
  );
  return (
    <div ref={containerRef} className={cn("relative flex w-full max-w-lg items-center justify-between px-6 py-10", className)} {...props}>
      <div className="flex flex-col gap-8">{[0, 1, 2].map((i) => <Node key={i} ref={nodeRefs[i]}>{icon(i)}</Node>)}</div>
      <Node ref={centerRef} className="size-16 border-primary/40 bg-primary text-primary-foreground">
        <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" role="img" aria-label="Your app"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" /></svg>
      </Node>
      <div className="flex flex-col gap-8">{[3, 4, 5].map((i) => <Node key={i} ref={nodeRefs[i]}>{icon(i)}</Node>)}</div>
      {nodeRefs.map((r, i) => (
        <AnimatedBeam key={i} containerRef={containerRef} fromRef={r} toRef={centerRef} curvature={curves[i]} duration={duration} delay={i * 0.4} dotted={dotted} reverse={reverse} />
      ))}
    </div>
  );
}
