"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export type TransactionStatus = "completed" | "pending" | "failed";

export interface Transaction {
  id: string;
  name: string;
  /** Signed amount in major units. Negative = money out. */
  amount: number;
  date: Date | string;
  category?: string;
  /** @default "completed" */
  status?: TransactionStatus;
  method?: string;
  reference?: string;
  note?: string;
  /** Replaces the initials avatar. */
  icon?: React.ReactNode;
}

export interface TransactionsListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  transactions: Transaction[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  locale?: string;
  /** Rows revealed per "Load more" (client paging). @default 10 */
  pageSize?: number;
  /** Server paging: show "Load more" while true and call `onLoadMore`. Overrides client paging. */
  hasMore?: boolean;
  onLoadMore?: () => void | Promise<void>;
  onTransactionClick?: (t: Transaction) => void;
  emptyState?: React.ReactNode;
  loading?: boolean;
}

type Filter = "all" | "in" | "out" | "pending";
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "in", label: "Money in" },
  { id: "out", label: "Money out" },
  { id: "pending", label: "Pending" },
];
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const card = "rounded-[var(--radius)] border border-border bg-card text-card-foreground";
const statusStyle: Record<TransactionStatus, string> = {
  completed: "bg-muted text-muted-foreground",
  pending: "bg-chart-4/20 text-foreground",
  failed: "bg-destructive/15 text-destructive",
};

function Ticker({ value, format }: { value: number; format: (n: number) => string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = React.useState(reduce ? value : 0);
  React.useEffect(() => {
    if (reduce) return setN(value);
    if (!inView) return;
    const t0 = performance.now(), ms = duration.slow * 1000;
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

const initials = (s: string) => s.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function TransactionsList({
  transactions, title, description, currency = "USD", locale, pageSize = 10, hasMore, onLoadMore, onTransactionClick, emptyState, loading = false, className, ...props
}: TransactionsListProps) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const [q, setQ] = React.useState("");
  const [filter, setFilter] = React.useState<Filter>("all");
  const [category, setCategory] = React.useState("all");
  const [shown, setShown] = React.useState(pageSize);
  const [open, setOpen] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const abs = (n: number) => money.format(Math.abs(n));
  const time = React.useMemo(() => new Intl.DateTimeFormat(locale, { timeStyle: "short" }), [locale]);
  const rel = React.useMemo(() => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }), [locale]);
  const dayFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { weekday: "long", month: "short", day: "numeric" }), [locale]);

  const label = (d: Date) => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const x = new Date(d); x.setHours(0, 0, 0, 0);
    const diff = Math.round((x.getTime() - t.getTime()) / 864e5);
    if (diff === 0 || diff === -1) { const s = rel.format(diff, "day"); return s[0].toUpperCase() + s.slice(1); }
    return dayFmt.format(d);
  };

  const all = React.useMemo(() => transactions.map((t) => ({ ...t, d: new Date(t.date), status: t.status ?? "completed" as TransactionStatus })).sort((a, b) => +b.d - +a.d), [transactions]);
  const categories = React.useMemo(() => [...new Set(all.map((t) => t.category).filter(Boolean))] as string[], [all]);

  const filtered = all.filter((t) => {
    if (filter === "in" && t.amount <= 0) return false;
    if (filter === "out" && t.amount >= 0) return false;
    if (filter === "pending" && t.status !== "pending") return false;
    if (category !== "all" && t.category !== category) return false;
    const s = q.trim().toLowerCase();
    return !s || `${t.name} ${t.category ?? ""} ${t.reference ?? ""}`.toLowerCase().includes(s);
  });
  React.useEffect(() => setShown(pageSize), [q, filter, category, pageSize]);

  const visible = onLoadMore ? filtered : filtered.slice(0, shown);
  const more = onLoadMore ? !!hasMore : filtered.length > shown;
  const income = filtered.filter((t) => t.amount > 0 && t.status !== "failed").reduce((a, b) => a + b.amount, 0);
  const spent = filtered.filter((t) => t.amount < 0 && t.status !== "failed").reduce((a, b) => a + Math.abs(b.amount), 0);

  const groups: { key: string; d: Date; items: typeof visible }[] = [];
  for (const t of visible) {
    const k = dayKey(t.d);
    const g = groups.find((x) => x.key === k);
    g ? g.items.push(t) : groups.push({ key: k, d: t.d, items: [t] });
  }

  const loadMore = async () => {
    if (onLoadMore) { setBusy(true); try { await onLoadMore(); } finally { setBusy(false); } } else setShown((n) => n + pageSize);
  };
  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  let row = 0;

  return (
    <div className={cn("flex w-full flex-col gap-4", className)} {...props}>
      {(title || description) && (
        <header>
          {title && <h2 className="text-xl font-semibold tracking-tight">{title}</h2>}
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </header>
      )}

      {loading ? (
        <div aria-busy="true" aria-label="Loading transactions" className="flex flex-col gap-2">
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className={cn(card, "h-16 animate-pulse motion-reduce:animate-none")} />)}
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {([["Money in", income, "text-primary"], ["Money out", spent, ""], ["Net", income - spent, income - spent >= 0 ? "text-primary" : "text-destructive"]] as const).map(([l, v, c]) => (
              <div key={l} className={cn(card, "p-4")}>
                <p className="text-sm text-muted-foreground">{l}</p>
                <p className={cn("mt-1 text-xl font-semibold tracking-tight", c)}><Ticker value={Math.abs(v)} format={(n) => `${l === "Net" && v < 0 ? "−" : ""}${money.format(n)}`} /></p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="min-w-48 flex-1"><span className="sr-only">Search transactions</span>
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, category or reference"
                className={cn("h-10 w-full rounded-lg border border-border bg-background px-3 text-sm placeholder:text-muted-foreground", ring)} /></label>
            {categories.length > 0 && (
              <label><span className="sr-only">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={cn("h-10 rounded-lg border border-border bg-background px-2 text-sm", ring)}>
                  <option value="all">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}
                </select></label>
            )}
          </div>
          <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}
                className={cn("rounded-full border px-3 py-1 text-sm font-medium transition-colors duration-(--duration-instant)", ring, filter === f.id ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground")}>{f.label}</button>
            ))}
          </div>
          <p className="sr-only" aria-live="polite">{filtered.length} transaction{filtered.length === 1 ? "" : "s"}</p>

          {filtered.length === 0 ? (
            <div className={cn(card, "px-6 py-14 text-center text-sm text-muted-foreground")}>{emptyState ?? "No transactions match your filters."}</div>
          ) : (
            <LayoutGroup id={uid}>
              <div className="flex flex-col gap-5">
                {groups.map((g) => (
                  <section key={g.key} aria-labelledby={`${uid}-${g.key}`}>
                    <h3 id={`${uid}-${g.key}`} className="mb-2 text-sm font-medium text-muted-foreground">{label(g.d)}</h3>
                    <ul className={cn(card, "relative divide-y divide-border overflow-hidden")}>
                      <AnimatePresence initial mode="popLayout">
                        {g.items.map((t) => {
                          const i = row++;
                          const isOpen = open === t.id;
                          const out = t.amount < 0;
                          return (
                            <motion.li key={t.id} layout={reduce ? false : "position"} initial={enter} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: duration.fast } }}
                              transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                              <button type="button" aria-expanded={isOpen} aria-controls={`${uid}-${t.id}`} onClick={() => { setOpen(isOpen ? null : t.id); onTransactionClick?.(t); }}
                                className={cn("flex w-full items-center gap-3 px-4 py-3 text-start transition-colors duration-(--duration-instant) hover:bg-muted/50", ring)}>
                                <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-xs font-semibold text-foreground [&>svg]:size-5" aria-hidden="true">{t.icon ?? initials(t.name)}</span>
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium">{t.name}</span>
                                  <span className="block truncate text-xs text-muted-foreground">{[t.category, time.format(t.d)].filter(Boolean).join(" · ")}</span>
                                </span>
                                {t.status !== "completed" && <span className={cn("hidden rounded-md px-2 py-0.5 text-xs font-medium capitalize sm:inline", statusStyle[t.status])}>{t.status}</span>}
                                <span className={cn("shrink-0 text-sm font-semibold tabular-nums", out ? "text-foreground" : "text-primary", t.status === "failed" && "line-through opacity-60")}>
                                  <span className="sr-only">{out ? "Money out, " : "Money in, "}{t.status !== "completed" ? `${t.status}, ` : ""}</span>{out ? "−" : "+"}{abs(t.amount)}
                                </span>
                                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("shrink-0 text-muted-foreground transition-transform duration-(--duration-fast)", isOpen && "rotate-90")}><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>
                              </button>
                              <AnimatePresence initial={false}>
                                {isOpen && (
                                  <motion.dl id={`${uid}-${t.id}`} className="grid grid-cols-2 gap-x-4 gap-y-2 bg-muted/30 px-4 py-3 ps-[4.25rem] text-sm sm:grid-cols-3"
                                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: -distance.reveal / 2 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: duration.fast } }}
                                    transition={reduce ? reducedTransition : spring.snappy}>
                                    {([["Status", t.status], ["Method", t.method], ["Reference", t.reference], ["Date", `${dayFmt.format(t.d)}, ${time.format(t.d)}`]] as const).filter(([, v]) => v).map(([k, v]) => (
                                      <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium capitalize">{v}</dd></div>
                                    ))}
                                    {t.note && <div className="col-span-full"><dt className="text-xs text-muted-foreground">Note</dt><dd>{t.note}</dd></div>}
                                  </motion.dl>
                                )}
                              </AnimatePresence>
                            </motion.li>
                          );
                        })}
                      </AnimatePresence>
                    </ul>
                  </section>
                ))}
              </div>
            </LayoutGroup>
          )}

          {more && filtered.length > 0 && (
            <button type="button" onClick={loadMore} disabled={busy} aria-busy={busy}
              className={cn("mx-auto inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium hover:bg-muted disabled:opacity-70", ring)}>{busy ? "Loading…" : "Load more"}</button>
          )}
        </>
      )}
    </div>
  );
}
