"use client";

import * as React from "react";
import { LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface CrmStage { id: string; label: string }

export interface CrmDeal {
  id: string;
  title: string;
  company: string;
  /** Deal value in major currency units. */
  value: number;
  stage: string;
  owner: string;
  /** Free text, e.g. "Closes Dec 20". */
  due?: string;
}

export interface CrmKpi {
  id: string;
  label: string;
  value: number;
  format?: (n: number) => string;
  /** Percent change vs. previous period. */
  change?: number;
}

export interface CrmActivity { id: string; text: React.ReactNode; time: string }

export interface CrmDashboardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right side of the header (new deal button, filters…). */
  actions?: React.ReactNode;
  stages: CrmStage[];
  deals: CrmDeal[];
  /** Cards above the board. Derived from `deals` when omitted. */
  kpis?: CrmKpi[];
  activity?: CrmActivity[];
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  locale?: string;
  /** Initial view. @default "pipeline" */
  defaultView?: "pipeline" | "list";
  /** Fired after a deal is moved (drag or select). The board updates optimistically. */
  onDealMove?: (deal: CrmDeal, toStage: string) => void;
  onDealClick?: (deal: CrmDeal) => void;
  /** Shown when there are no deals. */
  emptyState?: React.ReactNode;
  loading?: boolean;
}

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const card = "rounded-[var(--radius)] border border-border bg-card text-card-foreground";

function Ticker({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = React.useState(reduce ? value : 0);
  React.useEffect(() => {
    if (reduce) return setN(value);
    if (!inView) return;
    const t0 = performance.now(), ms = duration.hero * 1000;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms);
      setN(value * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, reduce]);
  return <span ref={ref} className="tabular-nums">{format(reduce || inView ? n : 0)}</span>;
}

function DealCard({ deal, stages, money, onMove, onOpen, onDragStart, dragging }: {
  deal: CrmDeal; stages: CrmStage[]; money: (n: number) => string; onMove: (to: string) => void; onOpen?: () => void; onDragStart: () => void; dragging: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.li layout layoutId={deal.id} transition={reduce ? { duration: 0 } : spring.snappy}
      className={cn(card, "list-none p-3 shadow-sm shadow-foreground/5 transition-opacity duration-(--duration-fast)", dragging && "opacity-50")}>
      <div draggable onDragStart={(e) => { e.dataTransfer.setData("text/plain", deal.id); e.dataTransfer.effectAllowed = "move"; onDragStart(); }} className="cursor-grab active:cursor-grabbing">
        <button type="button" onClick={onOpen} className={cn("block w-full rounded text-start text-sm font-medium hover:underline", ring)}>{deal.title}</button>
        <p className="mt-0.5 text-xs text-muted-foreground">{deal.company}</p>
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold tabular-nums">{money(deal.value)}</span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <span className="grid size-5 place-items-center rounded-full bg-muted text-[0.625rem] font-semibold text-foreground" aria-hidden="true">{deal.owner.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
            <span className="sr-only">Owner: {deal.owner}</span>
          </span>
        </div>
        {deal.due && <p className="mt-1.5 text-xs text-muted-foreground">{deal.due}</p>}
      </div>
      <label className="mt-2 block">
        <span className="sr-only">Move {deal.title} to stage</span>
        <select value={deal.stage} onChange={(e) => onMove(e.target.value)}
          className={cn("h-8 w-full rounded-md border border-border bg-background px-2 text-xs text-muted-foreground hover:text-foreground", ring)}>
          {stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
    </motion.li>
  );
}

export function CrmDashboard({
  title, description, actions, stages, deals: dealsProp, kpis, activity = [], currency = "USD", locale, defaultView = "pipeline",
  onDealMove, onDealClick, emptyState, loading = false, className, ...props
}: CrmDashboardProps) {
  const reduce = useReducedMotion();
  const [deals, setDeals] = React.useState(dealsProp);
  React.useEffect(() => setDeals(dealsProp), [dealsProp]);
  const [view, setView] = React.useState(defaultView);
  const [drag, setDrag] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<string | null>(null);
  const [say, setSay] = React.useState("");
  const [q, setQ] = React.useState("");
  const [stageFilter, setStageFilter] = React.useState("all");
  const uid = React.useId();

  const nf = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }), [locale, currency]);
  const money = (n: number) => nf.format(n);
  const compact = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }), [locale, currency]);
  const stageLabel = (id: string) => stages.find((s) => s.id === id)?.label ?? id;
  const last = stages[stages.length - 1]?.id;

  const move = (deal: CrmDeal, to: string) => {
    if (deal.stage === to) return;
    setDeals((d) => d.map((x) => (x.id === deal.id ? { ...x, stage: to } : x)));
    setSay(`Moved ${deal.title} to ${stageLabel(to)}`);
    onDealMove?.(deal, to);
  };

  const derived: CrmKpi[] = kpis ?? (() => {
    const open = deals.filter((d) => d.stage !== last);
    const won = deals.filter((d) => d.stage === last);
    return [
      { id: "pipe", label: "Open pipeline", value: open.reduce((a, b) => a + b.value, 0), format: (n) => compact.format(n) },
      { id: "open", label: "Open deals", value: open.length },
      { id: "won", label: "Won value", value: won.reduce((a, b) => a + b.value, 0), format: (n) => compact.format(n) },
      { id: "avg", label: "Avg. deal size", value: deals.length ? deals.reduce((a, b) => a + b.value, 0) / deals.length : 0, format: (n) => compact.format(n) },
    ];
  })();

  const rows = deals.filter((d) => (stageFilter === "all" || d.stage === stageFilter) && `${d.title} ${d.company} ${d.owner}`.toLowerCase().includes(q.trim().toLowerCase()));
  const panelIn = reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal };

  return (
    <div className={cn("flex w-full flex-col gap-4 sm:gap-6", className)} {...props}>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          <div role="group" aria-label="View" className="inline-flex rounded-lg border border-border bg-muted p-0.5">
            {(["pipeline", "list"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                className={cn("h-8 rounded-md px-3 text-sm font-medium capitalize transition-colors duration-(--duration-instant)", ring, view === v ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}>{v}</button>
            ))}
          </div>
          {actions}
        </div>
      </header>

      {loading ? (
        <div aria-busy="true" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className={cn(card, "h-24 animate-pulse motion-reduce:animate-none")} />)}</div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {derived.map((k, i) => (
              <motion.div key={k.id} className={cn(card, "p-4")} initial={panelIn} animate={{ opacity: 1, y: 0 }}
                transition={reduce ? reducedTransition : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                <p className="text-sm text-muted-foreground">{k.label}</p>
                <p className="mt-2 text-2xl font-semibold tracking-tight"><Ticker value={k.value} format={k.format ?? ((n) => new Intl.NumberFormat(locale).format(Math.round(n)))} /></p>
                {k.change != null && <p className={cn("mt-1 text-xs font-medium tabular-nums", k.change >= 0 ? "text-primary" : "text-destructive")}><span className="sr-only">{k.change >= 0 ? "Up" : "Down"} </span>{k.change >= 0 ? "▲" : "▼"} {Math.abs(k.change)}%</p>}
              </motion.div>
            ))}
          </div>

          <p className="sr-only" aria-live="polite">{say}</p>

          {deals.length === 0 ? (
            <div className={cn(card, "px-6 py-16 text-center text-sm text-muted-foreground")}>{emptyState ?? "No deals yet."}</div>
          ) : view === "pipeline" ? (
            <LayoutGroup id={uid}>
              <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 snap-x snap-mandatory sm:snap-none">
                {stages.map((s) => {
                  const col = deals.filter((d) => d.stage === s.id);
                  const total = col.reduce((a, b) => a + b.value, 0);
                  const active = over === s.id && drag != null;
                  return (
                    <section key={s.id} aria-labelledby={`${uid}-${s.id}`}
                      onDragOver={(e) => { e.preventDefault(); setOver(s.id); }} onDragLeave={() => setOver((o) => (o === s.id ? null : o))}
                      onDrop={(e) => { e.preventDefault(); const d = deals.find((x) => x.id === (drag ?? e.dataTransfer.getData("text/plain"))); if (d) move(d, s.id); setDrag(null); setOver(null); }}
                      className={cn("flex w-72 shrink-0 snap-start flex-col gap-3 rounded-[var(--radius)] border p-3 transition-colors duration-(--duration-fast)", active ? "border-ring bg-primary/10" : "border-border bg-muted/40")}>
                      <header className="flex items-baseline justify-between gap-2">
                        <h2 id={`${uid}-${s.id}`} className="text-sm font-semibold">{s.label} <span className="font-normal tabular-nums text-muted-foreground">{col.length}</span></h2>
                        <span className="text-xs tabular-nums text-muted-foreground">{compact.format(total)}</span>
                      </header>
                      <ul aria-label={`${s.label} deals`} className="flex min-h-16 flex-col gap-2">
                        {col.map((d) => <DealCard key={d.id} deal={d} stages={stages} money={money} dragging={drag === d.id} onDragStart={() => setDrag(d.id)} onMove={(to) => move(d, to)} onOpen={() => onDealClick?.(d)} />)}
                        {col.length === 0 && <li className="grid h-16 place-items-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">Drop a deal here</li>}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </LayoutGroup>
          ) : (
            <section className={cn(card, "p-4")}>
              <div className="mb-3 flex flex-wrap gap-2">
                <label className="min-w-48 flex-1"><span className="sr-only">Search deals</span>
                  <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search deals, companies, owners"
                    className={cn("h-9 w-full rounded-lg border border-border bg-background px-3 text-sm placeholder:text-muted-foreground", ring)} /></label>
                <label><span className="sr-only">Filter by stage</span>
                  <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)} className={cn("h-9 rounded-lg border border-border bg-background px-2 text-sm", ring)}>
                    <option value="all">All stages</option>{stages.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select></label>
              </div>
              <div className="-mx-4 overflow-x-auto">
                <table className="w-full min-w-[34rem] text-sm">
                  <thead><tr className="border-b border-border text-xs text-muted-foreground">
                    {["Deal", "Company", "Stage", "Owner", "Value"].map((h, i) => <th key={h} scope="col" className={cn("px-4 py-2 font-medium", i === 4 ? "text-end" : "text-start")}>{h}</th>)}
                  </tr></thead>
                  <tbody>
                    {rows.length === 0 ? <tr><td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">No deals match.</td></tr> : rows.map((d, i) => (
                      <motion.tr key={d.id} className="border-b border-border last:border-0 hover:bg-muted/40" initial={panelIn} animate={{ opacity: 1, y: 0 }}
                        transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                        <td className="px-4 py-3 font-medium"><button type="button" onClick={() => onDealClick?.(d)} className={cn("rounded text-start hover:underline", ring)}>{d.title}</button></td>
                        <td className="px-4 py-3 text-muted-foreground">{d.company}</td>
                        <td className="px-4 py-3"><span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">{stageLabel(d.stage)}</span></td>
                        <td className="px-4 py-3 text-muted-foreground">{d.owner}</td>
                        <td className="px-4 py-3 text-end font-medium tabular-nums">{money(d.value)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activity.length > 0 && (
            <section className={cn(card, "p-4 sm:p-5")}>
              <h2 className="mb-4 text-sm font-semibold">Recent activity</h2>
              <ol className="flex flex-col">
                {activity.map((a, i) => (
                  <motion.li key={a.id} className="relative flex gap-3 pb-4 text-sm last:pb-0" initial={panelIn} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                    transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {i < activity.length - 1 && <span className="absolute start-[0.2rem] top-4 h-[calc(100%-0.5rem)] w-px bg-border" aria-hidden="true" />}
                    <div className="min-w-0"><p>{a.text}</p><p className="mt-0.5 text-xs text-muted-foreground">{a.time}</p></div>
                  </motion.li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
}
