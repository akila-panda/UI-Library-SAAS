"use client";

import * as React from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced } from "@/lib/motion";

const easeEnter = [...ease.enter] as [number, number, number, number];
const fade = { duration: reduced.duration, ease: [...reduced.ease] as [number, number, number, number] };

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

type Direction = "up" | "down" | "flat";

const tones = {
  good: { arrow: "text-chart-3", pill: "bg-chart-3/15", line: "text-chart-3" },
  bad: { arrow: "text-destructive", pill: "bg-destructive/10", line: "text-destructive" },
  neutral: { arrow: "text-muted-foreground", pill: "bg-muted", line: "text-primary" },
} as const;

/* ───────────────────────── count-up (inlined so the card installs on its own) ───────────────────────── */

function useCountUp(target: number, enabled: boolean, ref: React.RefObject<Element | null>) {
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [current, setCurrent] = React.useState(target);
  const last = React.useRef(0);

  // Start from zero before first paint; server render and no-JS keep the final value.
  useIsoLayoutEffect(() => {
    if (enabled) setCurrent(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!enabled) {
      setCurrent(target);
      last.current = target;
      return;
    }
    if (!inView) return;
    const controls = animate(last.current, target, {
      duration: duration.hero,
      ease: easeEnter,
      onUpdate: (v) => {
        last.current = v;
        setCurrent(v);
      },
    });
    return () => controls.stop();
  }, [enabled, inView, target]);

  return current;
}

/* ───────────────────────── sparkline ───────────────────────── */

const W = 100;
const H = 32;
const PX = 2;
const PY = 3;
const HIDE = "inset(0 100% 0 0)";
const SHOW = "inset(0 0% 0 0)";

function buildPaths(data: number[]) {
  const pts = data.filter(Number.isFinite);
  if (pts.length < 2) return null;
  const min = Math.min(...pts);
  const max = Math.max(...pts);
  const span = max - min;
  const xy = pts.map((v, i) => [PX + (i / (pts.length - 1)) * (W - 2 * PX), span === 0 ? H / 2 : PY + (1 - (v - min) / span) * (H - 2 * PY)] as const);
  const n = (v: number) => v.toFixed(2);
  let line = `M${n(xy[0][0])},${n(xy[0][1])}`;
  for (let i = 1; i < xy.length; i++) {
    const [x0, y0] = xy[i - 1];
    const [x1, y1] = xy[i];
    const mx = (x0 + x1) / 2;
    line += `C${n(mx)},${n(y0)} ${n(mx)},${n(y1)} ${n(x1)},${n(y1)}`;
  }
  const area = `${line}L${n(xy[xy.length - 1][0])},${H}L${n(xy[0][0])},${H}Z`;
  return { line, area };
}

function Sparkline({ data, className }: { data: number[]; className: string }) {
  const reduce = useReducedMotion();
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const gradient = `spark-${React.useId().replace(/:/g, "")}`;
  const paths = React.useMemo(() => buildPaths(data), [data]);
  if (!paths) return null;

  const hidden = reduce ? { opacity: 0 } : { clipPath: HIDE };
  const shown = reduce ? { opacity: 1 } : { clipPath: SHOW };

  return (
    <div aria-hidden="true" data-slot="stat-sparkline" className="shrink-0 rtl:-scale-x-100">
      <motion.svg
        ref={ref}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={cn("block h-8 w-24 overflow-visible", className)}
        initial={hidden}
        animate={inView ? shown : hidden}
        transition={reduce ? fade : { duration: duration.hero, ease: easeEnter }}
      >
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={paths.area} fill={`url(#${gradient})`} />
        <path d={paths.line} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </motion.svg>
    </div>
  );
}

/* ───────────────────────── card ───────────────────────── */

export interface StatCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "title"> {
  /** Metric name, e.g. "Revenue". */
  label: string;
  /** Number counts up when scrolled into view; a string is shown as given. */
  value: string | number;
  /** Change versus the previous period, in percent (12.4 = +12.4%). */
  change?: number;
  /** Arrow direction. `auto` follows the sign of `change`. @default "auto" */
  trend?: "up" | "down" | "auto";
  /** Recent values, oldest first. Draws in once; needs two or more points. */
  sparkline?: number[];
  /** Icon shown in the top corner (decorative). */
  icon?: React.ReactNode;
  /** Text before a numeric value, e.g. "$". */
  prefix?: string;
  /** Text after a numeric value, e.g. "%". */
  suffix?: string;
  /** Fraction digits of a numeric value. @default 0 */
  decimals?: number;
  /** BCP 47 locale for digits and separators. @default browser locale */
  locale?: string;
  /** Caption beside the change, e.g. "vs last month". */
  changeLabel?: string;
  /** Lower is better (churn, latency): swaps the good / bad colours, keeps the arrow. @default false */
  invertTone?: boolean;
}

const ArrowIcon = ({ down }: { down: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={cn("size-3", down && "rotate-180")}>
    <path d="M6 10V2.5M2.75 5.5 6 2.25l3.25 3.25" />
  </svg>
);

/** KPI tile: label, animated value, change pill and an optional sparkline. */
export function StatCard({
  label,
  value,
  change,
  trend = "auto",
  sparkline,
  icon,
  prefix = "",
  suffix = "",
  decimals = 0,
  locale,
  changeLabel,
  invertTone = false,
  className,
  ...props
}: StatCardProps) {
  const reduce = useReducedMotion();
  const valueRef = React.useRef<HTMLSpanElement>(null);
  const isNumber = typeof value === "number";
  const current = useCountUp(isNumber ? value : 0, isNumber && !reduce, valueRef);

  const numberFormat = React.useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [locale, decimals],
  );
  const format = (v: number) => `${prefix}${numberFormat.format(v)}${suffix}`;
  const finalText = isNumber ? format(value) : value;
  const shownText = isNumber ? format(current) : value;

  const hasChange = typeof change === "number" && Number.isFinite(change);
  const direction: Direction = trend === "auto" ? (hasChange && change > 0 ? "up" : hasChange && change < 0 ? "down" : "flat") : trend;
  const tone = direction === "flat" ? tones.neutral : (direction === "up") !== invertTone ? tones.good : tones.bad;
  const changeText = hasChange
    ? new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(change / 100)
    : "";
  const spoken = direction === "up" ? "Up" : direction === "down" ? "Down" : "No change";

  return (
    <div
      data-slot="stat-card"
      className={cn("flex flex-col gap-3 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground", className)}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        {icon ? (
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
            {icon}
          </span>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-2">
          <span className="sr-only">{`${label}: ${finalText}`}</span>
          <span ref={valueRef} aria-hidden="true" data-slot="stat-value" className="truncate text-3xl font-semibold tracking-tight tabular-nums">
            {shownText}
          </span>
          {hasChange ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span data-slot="stat-change" data-trend={direction} className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium tabular-nums", tone.pill)}>
                {direction !== "flat" ? (
                  <span className={tone.arrow}>
                    <ArrowIcon down={direction === "down"} />
                  </span>
                ) : null}
                <span className="sr-only">{`${spoken} `}</span>
                {changeText}
              </span>
              {changeLabel ? <span className="text-muted-foreground">{changeLabel}</span> : null}
            </div>
          ) : null}
        </div>
        {sparkline ? <Sparkline data={sparkline} className={tone.line} /> : null}
      </div>
    </div>
  );
}
