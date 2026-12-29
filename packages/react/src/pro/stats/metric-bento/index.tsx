"use client";

import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export type MetricVisual =
  | { type: "bars"; data: number[]; label?: string }
  | { type: "line"; data: number[]; label?: string }
  | { type: "segments"; filled: number; total?: number; label?: string };

export interface BentoMetric {
  id: string;
  /** Name of the metric. */
  label: string;
  /** Final value. */
  value: number;
  prefix?: string;
  suffix?: string;
  /** Fraction digits. @default 0 */
  decimals?: number;
  /** Use compact notation (1.2K, 4.2B). */
  compact?: boolean;
  description?: string;
  /** Change in percent. The arrow follows the sign; `positive` says if the change is good news. */
  change?: { value: number; label?: string; positive?: boolean };
  visual?: MetricVisual;
  /** Tile size in the grid. @default "sm" */
  size?: "sm" | "wide" | "tall" | "lg";
}

export interface MetricBentoProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  metrics: BentoMetric[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** BCP 47 tag for number formatting. @default browser */
  locale?: string;
  /** Screen-reader words for the change chip. */
  labels?: { up: string; down: string };
  /** Heading element. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const sizeClass = {
  sm: "",
  wide: "sm:col-span-2",
  tall: "sm:row-span-2",
  lg: "sm:col-span-2 sm:row-span-2",
} as const;

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function useCount(value: number, run: boolean, reducedMotion: boolean | null) {
  const [n, setN] = React.useState(value);
  React.useEffect(() => {
    if (!run || reducedMotion) {
      setN(value);
      return;
    }
    const controls = animate(0, value, { duration: duration.hero, ease: ease.enter, onUpdate: setN });
    return () => controls.stop();
  }, [run, value, reducedMotion]);
  return n;
}

function Visual({ v, shown, reducedMotion, big }: { v: MetricVisual; shown: boolean; reducedMotion: boolean | null; big: boolean }) {
  const at = (i: number) => (reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base });
  const off = reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0 };
  const on = { opacity: 1, scaleY: 1 };
  const label = v.label ? { role: "img", "aria-label": v.label } : { "aria-hidden": true };

  if (v.type === "line") {
    const w = 100, h = 40, pad = 2;
    const min = Math.min(...v.data), span = Math.max(...v.data) - min || 1;
    const pts = v.data.map((d, i) => [(i / (v.data.length - 1 || 1)) * w, h - pad - ((d - min) / span) * (h - pad * 2)]);
    const line = "M" + pts.map((p) => `${p[0]!.toFixed(2)} ${p[1]!.toFixed(2)}`).join(" L");
    return (
      <div {...label} className={cn("mt-auto text-primary", big ? "h-32" : "h-16")}>
        <motion.svg
          viewBox={`0 0 ${w} ${h}`}
          preserveAspectRatio="none"
          className="size-full overflow-visible"
          initial={false}
          animate={{ opacity: shown ? 1 : 0 }}
          transition={reducedMotion ? reduced : { duration: duration.slow, ease: ease.enter }}
        >
          <path d={`${line} L${w} ${h} L0 ${h} Z`} className="fill-current opacity-10" />
          <path d={line} {...stroke} vectorEffect="non-scaling-stroke" />
        </motion.svg>
      </div>
    );
  }

  if (v.type === "bars") {
    const max = Math.max(...v.data) || 1;
    return (
      <div {...label} className={cn("mt-auto flex items-end gap-1.5", big ? "h-32" : "h-16")}>
        {v.data.map((d, i) => (
          <motion.span
            key={i}
            className={cn("flex-1 origin-bottom rounded-sm", i === v.data.length - 1 ? "bg-primary" : "bg-primary/40")}
            style={{ height: `${Math.max((d / max) * 100, 4)}%` }}
            initial={false}
            animate={shown ? on : off}
            transition={at(i)}
          />
        ))}
      </div>
    );
  }

  const total = v.total ?? 10;
  const filled = Math.min(Math.max(Math.round(v.filled), 0), total);
  const offX = reducedMotion ? { opacity: 0 } : { opacity: 0, scaleX: 0 };
  return (
    <div {...label} className="mt-auto flex gap-1">
      {Array.from({ length: total }, (_, i) => (
        <motion.span
          key={i}
          className={cn("h-2 flex-1 rounded-full", i < filled ? "bg-primary" : "bg-muted")}
          initial={false}
          animate={shown ? { opacity: 1, scaleX: 1 } : offX}
          transition={at(i)}
        />
      ))}
    </div>
  );
}

function Tile({ m, index, hydrated, locale, labels }: { m: BentoMetric; index: number; hydrated: boolean; locale?: string; labels: { up: string; down: string } }) {
  const ref = React.useRef<HTMLLIElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const [armed, setArmed] = React.useState(hydrated);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  const n = useCount(m.value, inView, reducedMotion);

  const d = m.decimals ?? 0;
  const nf = new Intl.NumberFormat(locale, m.compact ? { notation: "compact", maximumFractionDigits: d || 1 } : { minimumFractionDigits: d, maximumFractionDigits: d });
  const text = (x: number) => `${m.prefix ?? ""}${nf.format(x)}${m.suffix ?? ""}`;
  const big = m.size === "lg" || m.size === "tall";

  const c = m.change;
  const pct = c ? new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(Math.abs(c.value)) : "";
  const good = c ? (c.positive ?? c.value >= 0) : true;

  return (
    <motion.li
      ref={ref}
      className={cn(
        "flex flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground shadow-sm shadow-foreground/5 transition-colors duration-(--duration-fast) hover:border-ring/40",
        sizeClass[m.size ?? "sm"],
      )}
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{m.label}</p>
        {c && (
          <p className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-foreground">
            <svg viewBox="0 0 16 16" {...stroke} className={cn("size-3", good ? "text-chart-2" : "text-destructive")}>
              <path d={c.value >= 0 ? "M8 13V3m-4 4 4-4 4 4" : "M8 3v10m-4-4 4 4 4-4"} />
            </svg>
            <span aria-hidden="true">{pct}%</span>
            <span className="sr-only">
              {c.value >= 0 ? labels.up : labels.down} {pct}%{c.label ? ` ${c.label}` : ""}
            </span>
            {c.label && <span aria-hidden="true" className="hidden font-normal text-muted-foreground xl:inline">{c.label}</span>}
          </p>
        )}
      </div>
      <div>
        <p className={cn("font-semibold tracking-tight tabular-nums", big ? "text-5xl md:text-6xl" : "text-4xl")}>
          <span aria-hidden="true">{text(n)}</span>
          <span className="sr-only">{text(m.value)}</span>
        </p>
        {m.description && <p className="mt-1.5 text-sm text-muted-foreground text-pretty">{m.description}</p>}
      </div>
      {m.visual && <Visual v={m.visual} shown={shown} reducedMotion={reducedMotion} big={big} />}
    </motion.li>
  );
}

/** Bento grid of metric tiles. Tiles reveal on scroll, numbers count up once, and each tile can carry a small bar, line or segment visual. */
export function MetricBento({
  metrics,
  title,
  description,
  locale,
  labels = { up: "Up", down: "Down" },
  as: Heading = "h2",
  className,
  ...props
}: MetricBentoProps) {
  const uid = React.useId();
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);

  return (
    <section aria-labelledby={title ? `${uid}-title` : undefined} className={cn("mx-auto w-full max-w-6xl px-6 py-16", className)} {...props}>
      {(title || description) && (
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          {title && <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>}
          {description && <p className="max-w-2xl text-muted-foreground text-pretty">{description}</p>}
        </div>
      )}
      <ul className="grid auto-rows-[minmax(11rem,auto)] grid-flow-dense grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((m, i) => (
          <Tile key={m.id} m={m} index={i} hydrated={hydrated} locale={locale} labels={labels} />
        ))}
      </ul>
    </section>
  );
}
