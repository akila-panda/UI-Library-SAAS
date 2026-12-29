"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";
import { AnimatedBeam } from "@/components/ui/animated-beam";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroHubAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroHubNode {
  /** Integration name. Shown under the tile and read by screen readers. */
  name: string;
  /** Logo or icon (decorative). */
  icon: React.ReactNode;
}

export interface HeroIntegrationsHubProps extends Omit<React.ComponentProps<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroHubAction;
  secondaryAction?: HeroHubAction;
  /** Centre mark and the integrations around it (2–8 nodes). */
  hub: {
    /** Your logo, shown in the middle (decorative). */
    center: React.ReactNode;
    nodes: HeroHubNode[];
    /** Accessible name for the list of integrations. @default "Integrations" */
    label?: string;
  };
  /** Put the hub on the start side. @default false */
  reverse?: boolean;
  /** Seconds for one beam pass. @default 3 */
  duration?: number;
  /** Beam colours. @default "var(--primary)" / "var(--ring)" */
  gradientStart?: string;
  gradientStop?: string;
  /** Control labels (translate here). */
  labels?: { pause?: string; play?: string };
  /** Slot below the actions. */
  children?: React.ReactNode;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const pop =
  "animate-in fade-in zoom-in-95 fill-mode-backwards duration-(--duration-slow) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
/** Radius of the node ring, as % of the hub's width. */
const RING = 38;

function ActionButton({ action, variant }: { action: HeroHubAction; variant: "solid" | "outline" }) {
  const { label, href, target, rel, onClick } = action;
  if (href) {
    return (
      <MagneticButton asChild variant={variant} size="lg">
        <a href={href} target={target} rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)} onClick={onClick}>
          {label}
        </a>
      </MagneticButton>
    );
  }
  return (
    <MagneticButton variant={variant} size="lg" onClick={onClick}>
      {label}
    </MagneticButton>
  );
}

export function HeroIntegrationsHub({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  hub,
  reverse = false,
  duration = 3,
  gradientStart = "var(--primary)",
  gradientStop = "var(--ring)",
  labels,
  className,
  children,
  ...props
}: HeroIntegrationsHubProps) {
  const nodes = hub.nodes.slice(0, 8);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const centerRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useMemo(() => nodes.map(() => React.createRef<HTMLDivElement>()), [nodes.length]); // eslint-disable-line react-hooks/exhaustive-deps
  const reduced = useReducedMotion();
  const inView = useInView(containerRef, { amount: 0.2 });
  const [tabVisible, setTabVisible] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const l = { pause: "Pause animation", play: "Play animation", ...labels };
  /** Reduced motion keeps the beams mounted: the Animated Beam renders them as static paths. */
  const showBeams = Boolean(reduced) || (inView && tabVisible && !paused);

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const points = nodes.map((_, i) => {
    const a = (-90 + (i * 360) / nodes.length) * (Math.PI / 180);
    return { x: 50 + RING * Math.cos(a), y: 50 + RING * Math.sin(a) };
  });

  return (
    <section className={cn("relative w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div className={cn("flex flex-col items-start gap-6", reverse && "lg:order-last")}>
          {eyebrow ? (
            <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground")}>
              {eyebrow}
            </div>
          ) : null}
          <h1 style={step(1)} className={cn(enter, "text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl")}>
            {title}
          </h1>
          {description ? (
            <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}
          {primaryAction || secondaryAction ? (
            <div style={step(3)} className={cn(enter, "flex flex-wrap gap-3 pt-2")}>
              {primaryAction ? <ActionButton action={primaryAction} variant="solid" /> : null}
              {secondaryAction ? <ActionButton action={secondaryAction} variant="outline" /> : null}
            </div>
          ) : null}
          {children ? (
            <div style={step(4)} className={enter}>
              {children}
            </div>
          ) : null}
        </div>

        <div className={cn("flex flex-col items-center gap-3", reverse && "lg:order-first")}>
          <div ref={containerRef} className="relative aspect-square w-full max-w-md">
            <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full text-border rtl:-scale-x-100">
              {points.map((p, i) => (
                <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              ))}
            </svg>

            <div
              ref={centerRef}
              aria-hidden="true"
              style={{ top: "50%", insetInlineStart: "50%" }}
              className="absolute -ms-10 -mt-10 grid size-20 place-items-center rounded-2xl border border-border bg-card text-foreground shadow-lg shadow-primary/10 ring-1 ring-primary/30"
            >
              {hub.center}
            </div>

            <ul aria-label={hub.label ?? "Integrations"} className="contents">
              {nodes.map((n, i) => (
                <li
                  key={n.name}
                  style={{ ...step(i + 1), top: `${points[i].y}%`, insetInlineStart: `${points[i].x}%` }}
                  className={cn(pop, "absolute -ms-7 -mt-7 flex flex-col items-center")}
                >
                  <div ref={nodeRefs[i]} aria-hidden="true" className="grid size-14 place-items-center rounded-xl border border-border bg-card text-foreground shadow-sm">
                    {n.icon}
                  </div>
                  <span className="mt-1.5 hidden whitespace-nowrap text-xs text-muted-foreground sm:block">{n.name}</span>
                  <span className="sr-only sm:hidden">{n.name}</span>
                </li>
              ))}
            </ul>

            {showBeams
              ? nodes.map((n, i) => (
                  <AnimatedBeam
                    key={n.name}
                    containerRef={containerRef}
                    fromRef={nodeRefs[i]}
                    toRef={centerRef}
                    duration={duration}
                    reverse={i % 2 === 1}
                    gradientStart={gradientStart}
                    gradientStop={gradientStop}
                  />
                ))
              : null}
          </div>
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
