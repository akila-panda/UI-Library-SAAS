"use client";

import * as React from "react";
import { useAnimate, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ease, stagger } from "@/lib/motion";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroMeshAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroMeshDashboard {
  /** Accessible description of the mock (it is presentational). */
  label?: string;
  title?: string;
  stats: { label: string; value: string; delta?: string }[];
  /** Line chart values (any scale). */
  series: number[];
  seriesLabel?: string;
  /** Small floating card on the mock's corner. */
  chip?: { title: string; description?: string };
}

export interface HeroMeshDashboardProps extends Omit<React.ComponentProps<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroMeshAction;
  secondaryAction?: HeroMeshAction;
  /** Content of the dashboard mock. Falls back to a sample. */
  dashboard?: HeroMeshDashboard;
  /** Mesh colours. @default ["var(--primary)", "var(--ring)", "var(--chart-5)"] */
  colors?: string[];
  /** Seconds for one drift cycle of the mesh. @default 24 */
  duration?: number;
  /** How far the mesh and chip drift, in px. @default 40 */
  drift?: number;
  /** Control labels (translate here). */
  labels?: { pause?: string; play?: string };
  /** Slot below the actions. */
  children?: React.ReactNode;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;

const sample: HeroMeshDashboard = {
  label: "Product dashboard preview",
  title: "Overview",
  stats: [
    { label: "Revenue", value: "$48.2k", delta: "+12%" },
    { label: "Active users", value: "3,914", delta: "+4%" },
    { label: "Conversion", value: "6.8%", delta: "+0.6%" },
  ],
  series: [12, 18, 15, 24, 22, 31, 28, 38, 35, 46, 44, 58],
  seriesLabel: "Last 12 weeks",
  chip: { title: "New signup", description: "Priya just joined the Team plan" },
};

function ActionButton({ action, variant }: { action: HeroMeshAction; variant: "solid" | "outline" }) {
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

function Chart({ series }: { series: number[] }) {
  const max = Math.max(...series, 1);
  const min = Math.min(...series, 0);
  const pts = series.map((v, i) => [(i / Math.max(series.length - 1, 1)) * 100, 36 - ((v - min) / (max - min || 1)) * 32] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
  return (
    <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-32 w-full sm:h-44" aria-hidden="true">
      <path d={`${line} L100 40 L0 40 Z`} className="fill-primary/15" />
      <path d={line} fill="none" className="stroke-primary" strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

export function HeroMeshDashboard({
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  dashboard,
  colors = ["var(--primary)", "var(--ring)", "var(--chart-5)"],
  duration = 24,
  drift = 40,
  labels,
  className,
  children,
  ...props
}: HeroMeshDashboardProps) {
  const data = dashboard ?? sample;
  const [scope, animate] = useAnimate<HTMLElement>();
  const reduced = useReducedMotion();
  const inView = useInView(scope, { amount: 0.1 });
  const [tabVisible, setTabVisible] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const running = inView && tabVisible && !reduced && !paused;
  const l = { pause: "Pause animation", play: "Play animation", ...labels };
  const runningRef = React.useRef(running);
  runningRef.current = running;
  const controls = React.useRef<{ play(): void; pause(): void; stop(): void }[]>([]);

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  React.useEffect(() => {
    if (reduced || !scope.current) return;
    const els = scope.current.querySelectorAll<HTMLElement>("[data-drift]");
    controls.current = Array.from(els).map((el, i) => {
      const dir = i % 2 ? -1 : 1;
      const k = el.dataset.drift === "chip" ? 0.2 : 1;
      const c = animate(el, { x: [0, drift * k * dir, 0], y: [0, -drift * k * 0.7 * dir, 0] }, { duration: duration * (1 + i * 0.15), repeat: Infinity, ease: ease.standard });
      if (!runningRef.current) c.pause();
      return c;
    });
    return () => controls.current.forEach((c) => c.stop());
  }, [reduced, animate, scope, duration, drift]);

  React.useEffect(() => {
    controls.current.forEach((c) => (running ? c.play() : c.pause()));
  }, [running]);

  const blobs = ["-top-1/3 start-[-10%]", "-top-1/4 end-[-10%]", "top-1/3 start-1/3"];

  return (
    <section ref={scope} className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        {blobs.map((pos, i) => (
          <div
            key={pos}
            data-drift="blob"
            className={cn("absolute size-[28rem] rounded-full sm:size-[40rem]", pos)}
            style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${colors[i % colors.length]} 40%, transparent), transparent)` }}
          />
        ))}
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 pb-12 pt-16 text-center sm:pt-20 lg:pt-28">
        {eyebrow ? (
          <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground backdrop-blur-sm")}>
            {eyebrow}
          </div>
        ) : null}
        <h1 style={step(1)} className={cn(enter, "max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl")}>
          {title}
        </h1>
        {description ? (
          <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
            {description}
          </p>
        ) : null}
        {primaryAction || secondaryAction ? (
          <div style={step(3)} className={cn(enter, "flex flex-wrap justify-center gap-3 pt-2")}>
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

      <div className="mx-auto max-w-5xl px-6 pb-0">
        <div style={step(4)} className={cn(enter, "relative")}>
          <div
            role="img"
            aria-label={data.label ?? "Product dashboard preview"}
            className="select-none overflow-hidden rounded-t-[var(--radius)] border border-b-0 border-border bg-card text-card-foreground shadow-2xl shadow-foreground/10 [mask-image:linear-gradient(to_bottom,black_75%,transparent)] sm:[transform:perspective(1400px)_rotateX(6deg)]"
          >
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              <span className="size-2.5 rounded-full bg-muted-foreground/30" />
              {data.title ? <span className="ms-3 text-xs text-muted-foreground">{data.title}</span> : null}
            </div>
            <div className="grid gap-4 p-4 pb-16 sm:p-6 sm:pb-20">
              <div className="grid grid-cols-3 gap-3">
                {data.stats.slice(0, 3).map((s) => (
                  <div key={s.label} className="rounded-lg border border-border bg-background/50 p-3">
                    <p className="truncate text-xs text-muted-foreground">{s.label}</p>
                    <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight sm:text-2xl">{s.value}</p>
                    {s.delta ? <p className="text-xs tabular-nums text-primary">{s.delta}</p> : null}
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-background/50 p-3 sm:p-4">
                {data.seriesLabel ? <p className="mb-3 text-xs text-muted-foreground">{data.seriesLabel}</p> : null}
                <Chart series={data.series} />
              </div>
            </div>
          </div>
          {data.chip ? (
            <div
              data-drift="chip"
              aria-hidden="true"
              className="absolute -top-5 end-3 hidden max-w-60 rounded-lg border border-border bg-card px-3 py-2 text-start shadow-lg shadow-foreground/10 sm:block"
            >
              <p className="text-sm font-medium">{data.chip.title}</p>
              {data.chip.description ? <p className="text-xs text-muted-foreground">{data.chip.description}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
      {!reduced ? (
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="absolute start-4 top-4 rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {paused ? l.play : l.pause}
        </button>
      ) : null}
    </section>
  );
}
