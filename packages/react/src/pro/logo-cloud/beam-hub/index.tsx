"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";
import { AnimatedBeam } from "@/components/ui/animated-beam";

export interface LogoNode {
  /** Name. Shown under the tile on wider layouts and read by screen readers. */
  name: string;
  /** Logo or icon (decorative). */
  icon: React.ReactNode;
}

export interface LogoCloudBeamHubProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Logos on the start side. Data flows from them into the hub (2–5). */
  sources: LogoNode[];
  /** Logos on the end side. Data flows from the hub out to them (2–5). */
  destinations: LogoNode[];
  /** Your logo in the middle (decorative). */
  center: React.ReactNode;
  /** Accessible names of the two lists. @default "Sources" / "Destinations" */
  sourcesLabel?: string;
  destinationsLabel?: string;
  /** Link under the hub. */
  action?: { label: React.ReactNode; href: string };
  /** Seconds for one beam pass. @default 3 */
  duration?: number;
  /** Beam colours. @default "var(--primary)" / "var(--ring)" */
  gradientStart?: string;
  gradientStop?: string;
  labels?: { pause?: string; play?: string };
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const pop =
  "animate-in fade-in zoom-in-95 fill-mode-backwards duration-(--duration-slow) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** Column centres as % of the hub's width. Must match the column widths below (18%). */
const SRC_X = 9;
const DST_X = 91;
const yAt = (i: number, n: number) => ((i + 0.5) / n) * 100;

function Column({ nodes, refs, label, side, offset }: { nodes: LogoNode[]; refs: React.RefObject<HTMLDivElement | null>[]; label: string; side: "start" | "end"; offset: number }) {
  return (
    <ul aria-label={label} className={cn("absolute inset-y-0 flex w-[18%] flex-col items-center justify-around", side === "start" ? "start-0" : "end-0")}>
      {nodes.map((n, i) => (
        <li key={n.name} style={step(offset + i)} className={cn(pop, "flex flex-col items-center")}>
          <div ref={refs[i]} aria-hidden="true" className="grid size-12 place-items-center rounded-xl border border-border bg-card text-foreground shadow-sm sm:size-14">
            {n.icon}
          </div>
          <span className="mt-1 hidden whitespace-nowrap text-xs text-muted-foreground sm:block">{n.name}</span>
          <span className="sr-only sm:hidden">{n.name}</span>
        </li>
      ))}
    </ul>
  );
}

export function LogoCloudBeamHub({
  title,
  description,
  sources: sourcesProp,
  destinations: destinationsProp,
  center,
  sourcesLabel = "Sources",
  destinationsLabel = "Destinations",
  action,
  duration = 3,
  gradientStart = "var(--primary)",
  gradientStop = "var(--ring)",
  labels,
  className,
  ...props
}: LogoCloudBeamHubProps) {
  const sources = sourcesProp.slice(0, 5);
  const destinations = destinationsProp.slice(0, 5);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const centerRef = React.useRef<HTMLDivElement>(null);
  const srcRefs = React.useMemo(() => sources.map(() => React.createRef<HTMLDivElement>()), [sources.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const dstRefs = React.useMemo(() => destinations.map(() => React.createRef<HTMLDivElement>()), [destinations.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const reduced = useReducedMotion();
  const inView = useInView(containerRef, { amount: 0.2 });
  const [tabVisible, setTabVisible] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const l = { pause: "Pause animation", play: "Play animation", ...labels };
  /** Reduced motion keeps the beams mounted: the Animated Beam draws them as static paths. */
  const showBeams = Boolean(reduced) || (inView && tabVisible && !paused);

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 text-center">
        {title ? (
          <h2 style={step(0)} className={cn(enter, "text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl")}>
            {title}
          </h2>
        ) : null}
        {description ? (
          <p style={step(1)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
            {description}
          </p>
        ) : null}
      </div>

      <div className="mx-auto mt-12 flex max-w-3xl flex-col items-center gap-3">
        <div ref={containerRef} className="relative h-80 w-full sm:h-96">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full text-border rtl:-scale-x-100">
            {sources.map((_, i) => (
              <line key={`s${i}`} x1={SRC_X} y1={yAt(i, sources.length)} x2="50" y2="50" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
            {destinations.map((_, i) => (
              <line key={`d${i}`} x1="50" y1="50" x2={DST_X} y2={yAt(i, destinations.length)} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>

          <Column nodes={sources} refs={srcRefs} label={sourcesLabel} side="start" offset={1} />

          <div
            ref={centerRef}
            aria-hidden="true"
            style={{ top: "50%", insetInlineStart: "50%" }}
            className={cn(pop, "absolute -ms-10 -mt-10 grid size-20 place-items-center rounded-2xl border border-border bg-card text-foreground shadow-lg shadow-primary/10 ring-1 ring-primary/30")}
          >
            {center}
          </div>

          <Column nodes={destinations} refs={dstRefs} label={destinationsLabel} side="end" offset={2} />

          {showBeams ? (
            <>
              {sources.map((n, i) => (
                <AnimatedBeam key={`s-${n.name}`} containerRef={containerRef} fromRef={srcRefs[i]} toRef={centerRef} duration={duration} gradientStart={gradientStart} gradientStop={gradientStop} />
              ))}
              {destinations.map((n, i) => (
                <AnimatedBeam key={`d-${n.name}`} containerRef={containerRef} fromRef={centerRef} toRef={dstRefs[i]} duration={duration} gradientStart={gradientStart} gradientStop={gradientStop} />
              ))}
            </>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {action ? (
            <a href={action.href} className={cn("rounded text-sm font-medium text-foreground underline underline-offset-4 hover:text-primary", focus)}>
              {action.label}
            </a>
          ) : null}
          {!reduced ? (
            <button
              type="button"
              aria-pressed={paused}
              onClick={() => setPaused((p) => !p)}
              className={cn("rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground", focus)}
            >
              {paused ? l.play : l.pause}
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
