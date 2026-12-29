"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";
import { Card } from "@/components/ui/card";
import type { CardProps } from "@/components/ui/card";
import { Odometer } from "@/components/ui/kinetic-text";

type Base = Omit<CardProps, "children">;

/* ── Building blocks ──────────────────────────────────────────────────────── */

/** Delta chip: arrow turns with the sign; colour follows good/bad (`invert` for churn, latency). */
export function DeltaBadge({ value, invert = false, suffix = "%", className }: { value: number; invert?: boolean; suffix?: string; className?: string }) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const flat = value === 0;
  const good = flat ? null : value > 0 !== invert;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums transition-colors duration-(--duration-base)",
        good === null ? "bg-muted text-muted-foreground" : good ? "bg-[color-mix(in_oklch,var(--chart-2)_16%,transparent)] text-[var(--chart-2)]" : "bg-destructive/12 text-destructive",
        className,
      )}
    >
      <motion.svg viewBox="0 0 12 12" className="size-3" aria-hidden="true" initial={false} animate={{ rotate: flat ? 90 : value > 0 ? 0 : 180 }} transition={reduce ? { duration: 0 } : pace(spring.snappy, tempo)}>
        <path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </motion.svg>
      <span className="sr-only">{flat ? "No change" : value > 0 ? "Up" : "Down"}</span>
      {Math.abs(value).toFixed(1)}
      {suffix}
    </span>
  );
}

export interface SparkProps {
  data: number[];
  /** Interactive crosshair with the value under the pointer. @default true */
  scrub?: boolean;
  /** Called with the hovered index (or null) so a parent can show that value. */
  onScrub?: (index: number | null) => void;
  height?: number;
  color?: string;
  className?: string;
}

/** Area sparkline that draws in on view, morphs when data changes, and scrubs with the pointer or arrow keys. */
export function Spark({ data, scrub = true, onScrub, height = 56, color = "var(--primary)", className }: SparkProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const id = React.useId().replace(/:/g, "");
  const [hover, setHover] = React.useState<number | null>(null);
  const W = 200;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const pts = data.map((v, i) => [(i / Math.max(1, data.length - 1)) * W, height - 4 - ((v - min) / (max - min || 1)) * (height - 10)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
  const area = `${line}L${W},${height}L0,${height}Z`;
  const set = (i: number | null) => {
    setHover(i);
    onScrub?.(i);
  };
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${height}`}
      preserveAspectRatio="none"
      className={cn("h-14 w-full overflow-visible outline-none", scrub && "cursor-crosshair", className)}
      style={{ color }}
      tabIndex={scrub ? 0 : undefined}
      role={scrub ? "slider" : "img"}
      aria-label="Trend"
      aria-valuemin={scrub ? 0 : undefined}
      aria-valuemax={scrub ? data.length - 1 : undefined}
      aria-valuenow={scrub ? (hover ?? data.length - 1) : undefined}
      onPointerMove={(e) => {
        if (!scrub) return;
        const b = e.currentTarget.getBoundingClientRect();
        set(Math.max(0, Math.min(data.length - 1, Math.round(((e.clientX - b.left) / b.width) * (data.length - 1)))));
      }}
      onPointerLeave={() => set(null)}
      onBlur={() => set(null)}
      onKeyDown={(e) => {
        if (!scrub) return;
        const cur = hover ?? data.length - 1;
        if (e.key === "ArrowLeft") set(Math.max(0, cur - 1));
        else if (e.key === "ArrowRight") set(Math.min(data.length - 1, cur + 1));
        else return;
        e.preventDefault();
      }}
    >
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.28" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#${id})`} initial={{ opacity: 0 }} animate={{ opacity: inView || reduce ? 1 : 0, d: area }} transition={pace({ duration: duration.slow, ease: ease.standard, delay: reduce ? 0 : 0.5 }, tempo)} />
      <motion.path
        d={line}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: inView || reduce ? 1 : 0, d: line }}
        transition={pace({ pathLength: { duration: 0.9, ease: ease.emphasis }, d: { duration: duration.slow, ease: ease.standard } } as Record<string, unknown>, tempo)}
      />
      {hover !== null && pts[hover] && (
        <g>
          <line x1={pts[hover][0]} x2={pts[hover][0]} y1="0" y2={height} stroke="currentColor" strokeOpacity="0.35" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
          <circle cx={pts[hover][0]} cy={pts[hover][1]} r="3.5" fill="var(--background)" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </g>
      )}
    </svg>
  );
}

/** Progress toward a target; fills on view with a marker at 100%. */
export function GoalMeter({ value, goal, label = "Goal", format = (n: number) => n.toLocaleString() }: { value: number; goal: number; label?: string; format?: (n: number) => string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const pct = Math.min(1, value / goal);
  return (
    <div ref={ref} className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>
          {label} {format(goal)}
        </span>
        <span className="tabular-nums">{Math.round((value / goal) * 100)}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={value} aria-label={label}>
        <motion.div
          className={cn("h-full origin-left rounded-full", value >= goal ? "bg-[var(--chart-2)]" : "bg-primary")}
          initial={{ scaleX: reduce ? pct : 0 }}
          animate={{ scaleX: inView || reduce ? pct : 0 }}
          transition={pace({ duration: 1.1, ease: ease.emphasis, delay: 0.2 }, tempo)}
        />
      </div>
    </div>
  );
}

const RANGES = ["7D", "30D", "90D"] as const;
export type StatRange = (typeof RANGES)[number];

/** Segmented 7D / 30D / 90D switch with a gliding highlight. */
export function RangeSwitch({ value, onChange, ranges = RANGES as unknown as string[] }: { value: string; onChange: (r: string) => void; ranges?: string[] }) {
  const id = React.useId();
  const tempo = useTempo();
  return (
    <div role="radiogroup" aria-label="Range" className="inline-flex rounded-lg bg-muted p-0.5 text-[11px] font-medium">
      {ranges.map((r) => (
        <button key={r} type="button" role="radio" aria-checked={value === r} onClick={() => onChange(r)} className="relative rounded-md px-2 py-0.5 text-muted-foreground aria-checked:text-foreground">
          {value === r && <motion.span layoutId={id} className="absolute inset-0 rounded-md bg-background shadow-sm" transition={pace(spring.snappy, tempo)} />}
          <span className="relative">{r}</span>
        </button>
      ))}
    </div>
  );
}

const money = (n: number, currency = "USD") => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(n);

/* ── 1. KPI card ──────────────────────────────────────────────────────────── */

export interface KpiCardProps extends Base {
  label: string;
  value: number;
  /** Intl format for the value. */
  format?: Intl.NumberFormatOptions;
  delta?: number;
  /** Lower is better (churn, latency). */
  invert?: boolean;
  deltaLabel?: string;
  /** Trend series; scrubbing it rolls the headline to the hovered point. */
  series?: number[];
  /** Per-range series; adds a 7D/30D/90D switch. */
  ranges?: Partial<Record<StatRange, number[]>>;
  goal?: number;
  icon?: React.ReactNode;
}

/** The full stat card: rolling value, delta badge, scrubbable sparkline, range switch, goal meter, and every Card state. */
export function KpiCard({ label, value, format, delta, invert, deltaLabel = "vs last period", series, ranges, goal, icon, ...card }: KpiCardProps) {
  const keys = ranges ? (Object.keys(ranges) as StatRange[]) : [];
  const [range, setRange] = React.useState<StatRange | undefined>(keys[1] ?? keys[0]);
  const data = (range && ranges?.[range]) || series;
  const [scrub, setScrub] = React.useState<number | null>(null);
  const shown = scrub !== null && data ? data[scrub]! : value;
  return (
    <Card {...card}>
      <div className="flex items-start justify-between gap-2">
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          {icon && <span className="text-foreground/70 [&_svg]:size-4">{icon}</span>}
          {label}
        </span>
        {ranges && range && <RangeSwitch value={range} onChange={(r) => setRange(r as StatRange)} ranges={keys} />}
      </div>
      <div className="mt-2 flex items-end gap-3">
        <Odometer value={shown} format={format} className="text-3xl font-semibold tracking-tight" />
        {delta !== undefined && <DeltaBadge value={delta} invert={invert} className="mb-1" />}
      </div>
      <p className="mt-1 h-4 text-xs text-muted-foreground">{scrub !== null ? `Point ${scrub + 1} of ${data!.length}` : delta !== undefined ? deltaLabel : ""}</p>
      {data && <Spark data={data} onScrub={setScrub} className="mt-3" color={delta !== undefined && delta < 0 !== !!invert && delta !== 0 ? "var(--destructive)" : "var(--primary)"} />}
      {goal !== undefined && (
        <div className="mt-4">
          <GoalMeter value={value} goal={goal} format={(n) => new Intl.NumberFormat("en-US", { ...format, notation: "compact" }).format(n)} />
        </div>
      )}
    </Card>
  );
}

/* ── 2. Breakdown card ────────────────────────────────────────────────────── */

export interface BreakdownCardProps extends Base {
  label: string;
  segments: { label: string; value: number; color?: string }[];
  format?: Intl.NumberFormatOptions;
}

/** Headline total over a segmented bar; segments grow in from the left, and hovering one rolls the headline to its amount. */
export function BreakdownCard({ label, segments, format, ...card }: BreakdownCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [active, setActive] = React.useState<number | null>(null);
  const total = segments.reduce((a, s) => a + s.value, 0);
  const palette = ["var(--primary)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
  return (
    <Card {...card}>
      <div ref={ref} onPointerLeave={() => setActive(null)}>
        <span className="text-sm text-muted-foreground">{active === null ? label : segments[active]!.label}</span>
        <Odometer value={active === null ? total : segments[active]!.value} format={format} className="mt-2 block text-3xl font-semibold tracking-tight" />
        <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {segments.map((s, i) => (
            <motion.button
              key={s.label}
              type="button"
              aria-label={`${s.label}: ${new Intl.NumberFormat("en-US", format).format(s.value)}`}
              className="h-full origin-left rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
              style={{ background: s.color ?? palette[i % palette.length], width: `${(s.value / total) * 100}%` }}
              initial={{ scaleX: reduce ? 1 : 0 }}
              animate={{ scaleX: inView || reduce ? 1 : 0, opacity: active === null || active === i ? 1 : 0.35 }}
              transition={pace({ scaleX: { duration: 0.8, ease: ease.emphasis, delay: i * 0.08 }, opacity: { duration: duration.fast } } as Record<string, unknown>, tempo)}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            />
          ))}
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
          {segments.map((s, i) => (
            <li key={s.label} className={cn("flex items-center gap-2 transition-opacity duration-(--duration-fast)", active !== null && active !== i && "opacity-40")}>
              <span className="size-2 rounded-full" style={{ background: s.color ?? palette[i % palette.length] }} />
              <span className="text-muted-foreground">{s.label}</span>
              <span className="ml-auto tabular-nums">{Math.round((s.value / total) * 100)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

/* ── 3. Goal ring card ────────────────────────────────────────────────────── */

export interface GoalRingCardProps extends Base {
  label: string;
  value: number;
  goal: number;
  format?: Intl.NumberFormatOptions;
  caption?: string;
}

/** A ring fills toward the goal on view; hitting the goal swaps to the success colour with a small pop. */
export function GoalRingCard({ label, value, goal, format, caption, ...card }: GoalRingCardProps) {
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const pct = Math.min(1, value / goal);
  const done = value >= goal;
  return (
    <Card {...card}>
      <div className="flex items-center gap-5">
        <motion.svg ref={ref} viewBox="0 0 64 64" className="size-20 shrink-0 -rotate-90" animate={done && inView && !reduce ? { scale: [1, 1.08, 1] } : undefined} transition={{ delay: 1.2, duration: duration.slow }}>
          <circle cx="32" cy="32" r="27" fill="none" stroke="var(--muted)" strokeWidth="6" />
          <motion.circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke={done ? "var(--chart-2)" : "var(--primary)"}
            strokeWidth="6"
            strokeLinecap="round"
            initial={{ pathLength: reduce ? pct : 0 }}
            animate={{ pathLength: inView || reduce ? pct : 0 }}
            transition={pace({ duration: 1.2, ease: ease.emphasis }, tempo)}
          />
        </motion.svg>
        <div>
          <span className="text-sm text-muted-foreground">{label}</span>
          <Odometer value={value} format={format} className="mt-1 block text-2xl font-semibold tracking-tight" />
          <span className="text-xs text-muted-foreground">{caption ?? `${Math.round(pct * 100)}% of ${new Intl.NumberFormat("en-US", { ...format, notation: "compact" }).format(goal)}`}</span>
        </div>
      </div>
    </Card>
  );
}

/* ── 4. Comparison card (this period vs last) ─────────────────────────────── */

export interface CompareCardProps extends Base {
  label: string;
  current: number;
  previous: number;
  format?: Intl.NumberFormatOptions;
  invert?: boolean;
  labels?: [string, string];
}

/** Two bars, this period against the last, grow on view; the delta is computed for you. */
export function CompareCard({ label, current, previous, format, invert, labels = ["This month", "Last month"], ...card }: CompareCardProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const max = Math.max(current, previous) || 1;
  const delta = previous ? ((current - previous) / previous) * 100 : 0;
  const fmt = (n: number) => new Intl.NumberFormat("en-US", format).format(n);
  return (
    <Card {...card}>
      <div ref={ref} className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <DeltaBadge value={delta} invert={invert} />
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {[
          [labels[0], current, "bg-primary"],
          [labels[1], previous, "bg-muted-foreground/30"],
        ].map(([l, v, c], i) => (
          <div key={l as string} className="flex flex-col gap-1">
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">{l}</span>
              <span className="font-medium tabular-nums">{fmt(v as number)}</span>
            </div>
            <div className="h-2 rounded-full bg-muted">
              <motion.div
                className={cn("h-full origin-left rounded-full", c as string)}
                style={{ width: `${((v as number) / max) * 100}%` }}
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={{ scaleX: inView || reduce ? 1 : 0 }}
                transition={pace({ duration: 0.9, ease: ease.emphasis, delay: i * 0.12 }, tempo)}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

/* ── 5. Balance card (fintech) ────────────────────────────────────────────── */

export interface BalanceCardProps extends Base {
  /** Balance per currency code. */
  balances: Record<string, number>;
  series?: number[];
  /** Hide amounts until revealed. @default false */
  privacy?: boolean;
  actions?: React.ReactNode;
}

/** Balance that rolls between currencies, an eye toggle that blurs amounts, a draw-in trend and action slots. */
export function BalanceCard({ balances, series, privacy = false, actions, skin = "elevated", ...card }: BalanceCardProps) {
  const codes = Object.keys(balances);
  const [code, setCode] = React.useState(codes[0]!);
  const [hidden, setHidden] = React.useState(privacy);
  const tempo = useTempo();
  return (
    <Card skin={skin} {...card}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Total balance</span>
        <div className="flex items-center gap-2">
          {codes.length > 1 && <RangeSwitch value={code} onChange={setCode} ranges={codes} />}
          <button type="button" aria-pressed={hidden} aria-label={hidden ? "Show balance" : "Hide balance"} onClick={() => setHidden((h) => !h)} className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              <motion.path d="M4 4 20 20" initial={false} animate={{ pathLength: hidden ? 1 : 0 }} transition={pace(spring.snappy, tempo)} />
            </svg>
          </button>
        </div>
      </div>
      <motion.div className="mt-2" animate={{ filter: hidden ? "blur(10px)" : "blur(0px)" }} transition={{ duration: duration.base }} aria-hidden={hidden || undefined}>
        <Odometer value={balances[code]!} format={{ style: "currency", currency: code, maximumFractionDigits: 2 }} className="text-4xl font-semibold tracking-tight" />
      </motion.div>
      {hidden && <span className="sr-only">Balance hidden</span>}
      {series && <Spark data={series} scrub={false} className="mt-3" />}
      {actions && <div className="mt-4 flex gap-2">{actions}</div>}
    </Card>
  );
}

/* ── 6. Payout countdown ──────────────────────────────────────────────────── */

export interface PayoutCardProps extends Base {
  amount: number;
  currency?: string;
  /** When the payout lands. */
  at: Date;
  /** When the period started (for the ring). */
  from: Date;
}

/** Next payout amount with a ring that empties toward the settlement time and a live countdown. */
export function PayoutCard({ amount, currency = "USD", at, from, ...card }: PayoutCardProps) {
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const total = at.getTime() - from.getTime();
  const left = now === null ? total : Math.max(0, at.getTime() - now);
  const pct = total ? left / total : 0;
  const h = Math.floor(left / 3.6e6);
  const m = Math.floor((left % 3.6e6) / 6e4);
  const s = Math.floor((left % 6e4) / 1000);
  return (
    <Card {...card}>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 48 48" className="size-14 -rotate-90" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="var(--muted)" strokeWidth="4" />
          <circle cx="24" cy="24" r="20" fill="none" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - pct} className="transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none" />
        </svg>
        <div className="flex-1">
          <span className="text-sm text-muted-foreground">Next payout</span>
          <div className="text-2xl font-semibold tracking-tight tabular-nums">{money(amount, currency)}</div>
          <span className="text-xs text-muted-foreground tabular-nums" role="timer" aria-live="off">
            {left === 0 ? "Paying out now" : `in ${h}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`}
          </span>
        </div>
      </div>
    </Card>
  );
}

/* ── 7. Threshold / risk card ─────────────────────────────────────────────── */

export interface ThresholdCardProps extends Base {
  label: string;
  value: number;
  /** Warning and critical thresholds (value above them = worse). */
  thresholds: [number, number];
  format?: Intl.NumberFormatOptions;
  max?: number;
}

/** A gauge whose colour shifts through ok → warning → critical, pulsing once each time a threshold is crossed. Announces the level. */
export function ThresholdCard({ label, value, thresholds, format, max, ...card }: ThresholdCardProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const level = value >= thresholds[1] ? 2 : value >= thresholds[0] ? 1 : 0;
  const top = max ?? thresholds[1] * 1.4;
  const color = ["var(--chart-2)", "var(--chart-4)", "var(--destructive)"][level];
  const name = ["Healthy", "Warning", "Critical"][level];
  return (
    <Card {...card}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="relative inline-flex items-center gap-1.5 text-xs font-medium" style={{ color }} role="status">
          <span className="relative flex size-2">
            <AnimatePresence>
              {!reduce && level > 0 && <motion.span key={level} className="absolute inset-0 rounded-full" style={{ background: color }} initial={{ scale: 1, opacity: 0.7 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 1.2, repeat: level === 2 ? Infinity : 1 }} />}
            </AnimatePresence>
            <span className="relative size-2 rounded-full" style={{ background: color }} />
          </span>
          {name}
        </span>
      </div>
      <Odometer value={value} format={format} className="mt-2 block text-3xl font-semibold tracking-tight" />
      <div className="relative mt-4 h-2 rounded-full bg-muted">
        {thresholds.map((t) => (
          <span key={t} className="absolute top-1/2 h-3.5 w-px -translate-y-1/2 bg-foreground/30" style={{ left: `${(t / top) * 100}%` }} />
        ))}
        <motion.div className="h-full rounded-full" initial={false} animate={{ width: `${Math.min(100, (value / top) * 100)}%`, backgroundColor: color }} transition={pace({ duration: duration.slow, ease: ease.standard }, tempo)} />
      </div>
    </Card>
  );
}

/* ── 8. Stat group (compact row) ──────────────────────────────────────────── */

export interface StatGroupProps extends Base {
  stats: { label: string; value: number; delta?: number; invert?: boolean; format?: Intl.NumberFormatOptions; href?: string }[];
}

/** Several compact stats in one card, divided; each can link somewhere. Stacks on small screens. */
export function StatGroup({ stats, className, ...card }: StatGroupProps) {
  return (
    <Card className={cn("p-0", className)} {...card}>
      <div className="grid divide-y divide-border/60 sm:grid-flow-col sm:auto-cols-fr sm:divide-x sm:divide-y-0">
        {stats.map((s) => {
          const body = (
            <>
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <div className="mt-1 flex items-center gap-2">
                <Odometer value={s.value} format={s.format} className="text-xl font-semibold tracking-tight" />
                {s.delta !== undefined && <DeltaBadge value={s.delta} invert={s.invert} />}
              </div>
            </>
          );
          return s.href ? (
            <a key={s.label} href={s.href} className="group/stat block p-4 transition-colors duration-(--duration-fast) hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
              {body}
            </a>
          ) : (
            <div key={s.label} className="p-4">
              {body}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
