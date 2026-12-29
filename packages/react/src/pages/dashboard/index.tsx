"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

/* ───────────────────────────── Types ───────────────────────────── */

export interface DashboardKpi {
  id: string;
  label: string;
  value: number;
  /** Change vs. the previous period, in percent. Sign decides the trend colour. */
  change?: number;
  /** Small trend line under the value. */
  sparkline?: number[];
  /** Formats the value. Defaults to `Intl.NumberFormat`. */
  format?: (n: number) => string;
  icon?: React.ReactNode;
}

export interface DashboardSeries {
  /** Rows, e.g. `{ month: "Jan", revenue: 1200, costs: 800 }`. */
  data: Record<string, string | number>[];
  /** Key of the x-axis label. */
  index: string;
  /** Keys plotted as series. */
  categories: string[];
  valueFormatter?: (n: number) => string;
}

export interface DashboardBreakdownItem { label: string; value: number }

export interface DashboardActivity { id: string; title: string; detail?: string; time: string }

export interface DashboardColumn {
  key: string;
  header: string;
  align?: "start" | "end";
}

export interface DashboardRow { id: string; [key: string]: React.ReactNode }

export interface DashboardOverviewProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** `analytics`: wide trend chart + donut. `saas-admin`: bar chart + activity feed. @default "analytics" */
  variant?: "analytics" | "saas-admin";
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right side of the page header (date range, export button…). */
  actions?: React.ReactNode;
  kpis: DashboardKpi[];
  /** Main chart. Area in `analytics`, grouped bars in `saas-admin`. */
  chart: DashboardSeries;
  chartTitle?: React.ReactNode;
  /** Donut data (`analytics`). */
  breakdown?: DashboardBreakdownItem[];
  breakdownTitle?: React.ReactNode;
  /** Feed items (`saas-admin`). */
  activity?: DashboardActivity[];
  activityTitle?: React.ReactNode;
  tableTitle?: React.ReactNode;
  columns: DashboardColumn[];
  rows: DashboardRow[];
  /** Shown instead of the table body when `rows` is empty. */
  emptyState?: React.ReactNode;
  /** Skeleton instead of content. */
  loading?: boolean;
}

/* ───────────────────────────── Helpers ───────────────────────────── */

const palette = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
const nf = new Intl.NumberFormat();
const card = "rounded-[var(--radius)] border border-border bg-card text-card-foreground";
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function useDir(ref: React.RefObject<HTMLElement | null>) {
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => { if (ref.current) setRtl(getComputedStyle(ref.current).direction === "rtl"); }, [ref]);
  return rtl;
}

/** Reveals children left→right (right→left in RTL) once in view. Reduced motion: opacity fade. */
function Reveal({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const rtl = useDir(ref);
  const hidden = reduce ? { opacity: 0 } : { clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" };
  return (
    <motion.div ref={ref} className={className} initial={hidden} animate={inView ? { opacity: 1, clipPath: "inset(0 0% 0 0%)" } : hidden}
      transition={reduce ? reducedTransition : { duration: duration.hero, ease: ease.enter }}>
      {children}
    </motion.div>
  );
}

/** Counts up to `value` when first in view. Reduced motion: shows the final value. */
function Ticker({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = React.useState(reduce ? value : 0);
  React.useEffect(() => {
    if (reduce) return setN(value);
    if (!inView) return;
    const t0 = performance.now();
    const ms = duration.hero * 1000;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);
  return <span ref={ref} className="tabular-nums">{format(inView || reduce ? n : 0)}</span>;
}

function Spark({ values, color }: { values: number[]; color: string }) {
  const w = 96, h = 28, min = Math.min(...values), max = Math.max(...values), span = max - min || 1;
  const pts = values.map((v, i) => [(i / Math.max(1, values.length - 1)) * w, h - 3 - ((v - min) / span) * (h - 6)]);
  return (
    <Reveal className="shrink-0">
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" className="rtl:-scale-x-100">
        <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Reveal>
  );
}

function Kpi({ k }: { k: DashboardKpi }) {
  const fmt = k.format ?? ((n: number) => nf.format(Math.round(n)));
  const up = (k.change ?? 0) >= 0;
  return (
    <div className={cn(card, "flex flex-col gap-3 p-4")}>
      <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>{k.label}</span>
        {k.icon && <span className="grid size-8 place-items-center rounded-lg bg-muted [&>svg]:size-4" aria-hidden="true">{k.icon}</span>}
      </div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-2xl font-semibold tracking-tight"><Ticker value={k.value} format={fmt} /></p>
          {k.change != null && (
            <p className={cn("mt-1 inline-flex items-center gap-1 text-xs font-medium tabular-nums", up ? "text-primary" : "text-destructive")}>
              <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={up ? "" : "rotate-180"}><path d="M6 10V2m0 0L2.5 5.5M6 2l3.5 3.5" /></svg>
              <span className="sr-only">{up ? "Up" : "Down"} </span>{Math.abs(k.change)}%
            </p>
          )}
        </div>
        {k.sparkline && <Spark values={k.sparkline} color={up ? "var(--primary)" : "var(--destructive)"} />}
      </div>
    </div>
  );
}

/* ───────────────────────────── Charts ───────────────────────────── */

function useActive(count: number) {
  const [i, setI] = React.useState<number | null>(null);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const d = (e.key === "ArrowRight") !== rtl ? 1 : -1;
      setI((c) => Math.max(0, Math.min(count - 1, (c ?? (d > 0 ? -1 : count)) + d)));
    } else if (e.key === "Escape") setI(null);
  };
  return { i, setI, onKeyDown };
}

function SeriesChart({ s, kind, label }: { s: DashboardSeries; kind: "area" | "bar"; label: string }) {
  const W = 640, H = 240, P = { t: 12, b: 4 };
  const fmt = s.valueFormatter ?? ((n: number) => nf.format(n));
  const n = s.data.length;
  const max = Math.max(1, ...s.data.flatMap((d) => s.categories.map((c) => Number(d[c]) || 0))) * 1.1;
  const y = (v: number) => H - P.b - (v / max) * (H - P.t - P.b);
  const step = n > 1 ? W / (n - 1) : W;
  const x = (i: number) => (kind === "area" ? i * step : (i + 0.5) * (W / n));
  const { i: active, setI, onKeyDown } = useActive(n);
  const rtl = React.useRef(false);
  const ref = React.useRef<HTMLDivElement>(null);
  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    rtl.current = getComputedStyle(e.currentTarget).direction === "rtl";
    const f = rtl.current ? 1 - (e.clientX - r.left) / r.width : (e.clientX - r.left) / r.width;
    setI(Math.max(0, Math.min(n - 1, kind === "area" ? Math.round(f * (n - 1)) : Math.floor(f * n))));
  };
  const ticks = [0, 0.5, 1].map((f) => max * f);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
        {s.categories.map((c, ci) => (<span key={c} className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: palette[ci % 5] }} aria-hidden="true" />{c}</span>))}
      </div>
      <div className="flex gap-2">
        <div className="flex h-60 flex-col justify-between pb-1 text-[0.6875rem] tabular-nums text-muted-foreground" aria-hidden="true">
          {[...ticks].reverse().map((t) => <span key={t}>{fmt(Math.round(t))}</span>)}
        </div>
        <div ref={ref} className={cn("relative min-w-0 flex-1 touch-pan-y rounded-lg", ring)} tabIndex={0} role="group" aria-label={`${label}. Use left and right arrow keys to read values.`}
          onPointerMove={onMove} onPointerLeave={() => setI(null)} onKeyDown={onKeyDown} onBlur={() => setI(null)}>
          <Reveal>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-60 w-full rtl:-scale-x-100" aria-hidden="true">
              {ticks.map((t) => <line key={t} x1="0" x2={W} y1={y(t)} y2={y(t)} stroke="var(--border)" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
              {kind === "area" && s.categories.map((c, ci) => {
                const pts = s.data.map((d, i) => `${x(i)},${y(Number(d[c]) || 0)}`);
                return (
                  <g key={c}>
                    <polygon points={`0,${H} ${pts.join(" ")} ${W},${H}`} fill={palette[ci % 5]} opacity="0.14" />
                    <polyline points={pts.join(" ")} fill="none" stroke={palette[ci % 5]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                  </g>
                );
              })}
              {kind === "bar" && s.data.map((d, i) => {
                const slot = W / n, bw = (slot * 0.6) / s.categories.length;
                return s.categories.map((c, ci) => (
                  <rect key={`${i}-${c}`} x={i * slot + slot * 0.2 + ci * bw} y={y(Number(d[c]) || 0)} width={Math.max(2, bw - 3)} height={H - P.b - y(Number(d[c]) || 0)} rx="3"
                    fill={palette[ci % 5]} opacity={active == null || active === i ? 1 : 0.4} />
                ));
              })}
              {kind === "area" && active != null && <line x1={x(active)} x2={x(active)} y1="0" y2={H} stroke="var(--ring)" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
            </svg>
          </Reveal>
          {active != null && (
            <div className="pointer-events-none absolute top-1 z-10 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs shadow-md shadow-foreground/10"
              style={{ insetInlineStart: `clamp(0%, calc(${(x(active) / W) * 100}% - 3rem), calc(100% - 7rem))` }}>
              <p className="mb-1 font-medium">{String(s.data[active][s.index])}</p>
              {s.categories.map((c, ci) => (
                <p key={c} className="flex items-center justify-between gap-4 tabular-nums"><span className="inline-flex items-center gap-1.5 text-muted-foreground"><span className="size-1.5 rounded-full" style={{ background: palette[ci % 5] }} />{c}</span>{fmt(Number(s.data[active][c]) || 0)}</p>
              ))}
            </div>
          )}
          <span className="sr-only" aria-live="polite">{active != null ? `${s.data[active][s.index]}: ${s.categories.map((c) => `${c} ${fmt(Number(s.data[active][c]) || 0)}`).join(", ")}` : ""}</span>
        </div>
      </div>
      <div className="mt-1 flex gap-2" aria-hidden="true">
        <span className="w-9 shrink-0" />
        <div className="flex min-w-0 flex-1 justify-between text-[0.6875rem] text-muted-foreground">
          {s.data.map((d, i) => <span key={i} className={cn("truncate", n > 8 && i % 2 && "invisible")}>{String(d[s.index])}</span>)}
        </div>
      </div>
      <table className="sr-only">
        <caption>{label}</caption>
        <thead><tr><th>{s.index}</th>{s.categories.map((c) => <th key={c}>{c}</th>)}</tr></thead>
        <tbody>{s.data.map((d, i) => <tr key={i}><th>{String(d[s.index])}</th>{s.categories.map((c) => <td key={c}>{fmt(Number(d[c]) || 0)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Donut({ items, label }: { items: DashboardBreakdownItem[]; label: string }) {
  const total = items.reduce((a, b) => a + b.value, 0) || 1;
  const r = 52, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:flex-col">
      <Reveal>
        <svg viewBox="0 0 140 140" width="148" height="148" role="img" aria-label={`${label}: ${items.map((i) => `${i.label} ${Math.round((i.value / total) * 100)}%`).join(", ")}`} className="-rotate-90 rtl:rotate-90 rtl:-scale-x-100">
          <circle cx="70" cy="70" r={r} fill="none" stroke="var(--muted)" strokeWidth="16" />
          {items.map((it, i) => {
            const len = (it.value / total) * c, off = -acc; acc += len;
            return <circle key={it.label} cx="70" cy="70" r={r} fill="none" stroke={palette[i % 5]} strokeWidth="16" strokeDasharray={`${Math.max(0, len - 2)} ${c}`} strokeDashoffset={off} />;
          })}
        </svg>
      </Reveal>
      <ul className="flex w-full max-w-56 flex-col gap-1.5 text-sm">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-2"><span className="size-2 rounded-full" style={{ background: palette[i % 5] }} aria-hidden="true" />{it.label}</span>
            <span className="tabular-nums text-muted-foreground">{Math.round((it.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ───────────────────────────── Sections ───────────────────────────── */

function Panel({ title, children, className }: { title?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.section className={cn(card, "min-w-0 p-4 sm:p-5", className)}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={reduce ? reducedTransition : spring.gentle}>
      {title && <h2 className="mb-4 text-sm font-semibold">{title}</h2>}
      {children}
    </motion.section>
  );
}

function Skeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={cn(card, "h-28 animate-pulse motion-reduce:animate-none")} />)}</div>
      <div className={cn(card, "h-80 animate-pulse motion-reduce:animate-none")} />
    </div>
  );
}

export function DashboardOverview({
  variant = "analytics", title, description, actions, kpis, chart, chartTitle = "Trend", breakdown = [], breakdownTitle = "Breakdown",
  activity = [], activityTitle = "Recent activity", tableTitle = "Latest", columns, rows, emptyState, loading = false, className, ...props
}: DashboardOverviewProps) {
  const reduce = useReducedMotion();
  return (
    <div className={cn("flex w-full flex-col gap-4 sm:gap-6", className)} {...props}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </header>

      {loading ? <Skeleton /> : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">{kpis.map((k) => <Kpi key={k.id} k={k} />)}</div>

          <div className={cn("grid gap-4", variant === "analytics" ? "lg:grid-cols-3" : "lg:grid-cols-5")}>
            <Panel title={chartTitle} className={variant === "analytics" ? "lg:col-span-2" : "lg:col-span-3"}>
              <SeriesChart s={chart} kind={variant === "analytics" ? "area" : "bar"} label={typeof chartTitle === "string" ? chartTitle : "Chart"} />
            </Panel>
            {variant === "analytics" ? (
              <Panel title={breakdownTitle}><Donut items={breakdown} label={typeof breakdownTitle === "string" ? breakdownTitle : "Breakdown"} /></Panel>
            ) : (
              <Panel title={activityTitle} className="lg:col-span-2">
                <ol className="flex flex-col">
                  {activity.map((a, i) => (
                    <motion.li key={a.id} className="relative flex gap-3 pb-4 last:pb-0"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                      transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                      <span className="relative mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                      {i < activity.length - 1 && <span className="absolute start-[0.2rem] top-4 h-[calc(100%-0.5rem)] w-px bg-border" aria-hidden="true" />}
                      <div className="min-w-0 text-sm">
                        <p className="font-medium">{a.title}</p>
                        {a.detail && <p className="text-muted-foreground">{a.detail}</p>}
                        <p className="mt-0.5 text-xs text-muted-foreground">{a.time}</p>
                      </div>
                    </motion.li>
                  ))}
                </ol>
              </Panel>
            )}
          </div>

          <Panel title={tableTitle}>
            <div className="-mx-4 overflow-x-auto sm:-mx-5">
              <table className="w-full min-w-[32rem] text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    {columns.map((c) => <th key={c.key} scope="col" className={cn("px-4 py-2 font-medium first:ps-4 sm:px-5", c.align === "end" ? "text-end" : "text-start")}>{c.header}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 ? (
                    <tr><td colSpan={columns.length} className="px-5 py-10 text-center text-muted-foreground">{emptyState ?? "Nothing to show yet."}</td></tr>
                  ) : rows.map((r, i) => (
                    <motion.tr key={r.id} className="border-b border-border last:border-0 hover:bg-muted/40"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal / 2 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                      transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                      {columns.map((c, ci) => (
                        <td key={c.key} className={cn("px-4 py-3 sm:px-5", c.align === "end" ? "text-end tabular-nums" : "text-start", ci === 0 && "font-medium")}>{r[c.key]}</td>
                      ))}
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}
    </div>
  );
}
