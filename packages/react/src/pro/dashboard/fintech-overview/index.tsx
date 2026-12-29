"use client";

import * as React from "react";
import { animate, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease } from "@/lib/motion";

const easeEnter = [...ease.enter] as [number, number, number, number];

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** `idle` (server, no JS) and `shown` look finished; `armed` is the not-yet-reached state for content below the fold. */
function useReveal<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<RevealState>("idle");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      setState("shown");
      return;
    }
    setState("armed");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

const revealClass =
  "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-enter) data-[reveal=armed]:translate-y-(--distance-reveal) data-[reveal=armed]:opacity-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:translate-y-0";
const delay = (n: number): React.CSSProperties => ({ transitionDelay: `calc(var(--stagger-base) * ${Math.min(n, 8)})` });

/** Counts from 0 to `value` once, the first time it is on screen. Shows the final value without JS and with reduced motion. */
function useCountUp(value: number) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLElement>(null);
  const [shown, setShown] = React.useState(value);
  const done = React.useRef(false);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (reduce || done.current || !el || typeof IntersectionObserver === "undefined") {
      setShown(value);
      return;
    }
    setShown(0);
    let controls: { stop: () => void } | undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      done.current = true;
      controls = animate(0, value, { duration: duration.hero, ease: easeEnter, onUpdate: setShown });
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop();
    };
  }, [value, reduce]);
  return [ref, shown] as const;
}

/* ───────────────────────── public types ───────────────────────── */

export interface FintechAccount {
  id: string;
  name: string;
  type?: string;
  /** Last digits, shown as "•••• 4242". */
  mask?: string;
  balance: number;
  /** Recent balance history, oldest first. */
  series?: number[];
}
export interface FintechCashflow {
  label: string;
  income: number;
  spend: number;
}
export interface FintechSpending {
  label: string;
  value: number;
}
export interface FintechTransaction {
  id: string;
  merchant: string;
  category: string;
  date: Date | string | number;
  /** Negative means money out. */
  amount: number;
  pending?: boolean;
}

export interface FintechLabels {
  totalBalance: string;
  accounts: string;
  cashflow: string;
  income: string;
  spend: string;
  spending: string;
  transactions: string;
  pending: string;
  period: string;
  up: string;
  down: string;
  minus: string;
  period_: string;
  empty: string;
  date: string;
  merchant: string;
  category: string;
  amount: string;
  total: string;
  share: string;
}

export const defaultFintechLabels: FintechLabels = {
  totalBalance: "Total balance",
  accounts: "Accounts",
  cashflow: "Cash flow",
  income: "Income",
  spend: "Spending",
  spending: "Where your money went",
  transactions: "Recent transactions",
  pending: "Pending",
  period: "vs previous period",
  up: "up",
  down: "down",
  minus: "minus",
  period_: "Period",
  empty: "No transactions yet.",
  date: "Date",
  merchant: "Merchant",
  category: "Category",
  amount: "Amount",
  total: "Total",
  share: "Share",
};

export interface FintechOverviewProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  balance: { total: number; change: number; periodLabel?: string };
  accounts: FintechAccount[];
  cashflow: FintechCashflow[];
  spending: FintechSpending[];
  transactions: FintechTransaction[];
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  locale?: string;
  onSelectAccount?: (account: FintechAccount) => void;
  onSelectTransaction?: (transaction: FintechTransaction) => void;
  title?: React.ReactNode;
  actions?: React.ReactNode;
  labels?: Partial<FintechLabels>;
  /** Heading level of the page title; section titles sit one level below. @default 1 */
  headingLevel?: 1 | 2;
}

/* ───────────────────────── pieces ───────────────────────── */

const segmentColors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function Sparkline({ series, state }: { series: number[]; state: RevealState }) {
  if (series.length < 2) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const w = 100;
  const h = 32;
  const pts = series.map((v, i) => `${((i / (series.length - 1)) * w).toFixed(2)},${(h - 2 - ((v - min) / span) * (h - 4)).toFixed(2)}`);
  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      data-reveal={state}
      className="h-8 w-full text-primary transition-[clip-path] duration-(--duration-slow) ease-(--ease-enter) data-[reveal=armed]:[clip-path:inset(0_100%_0_0)] motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:[clip-path:inset(0)]"
    >
      <polyline points={pts.join(" ")} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function AccountCard({ account, index, money, onSelect }: { account: FintechAccount; index: number; money: (n: number) => string; onSelect?: (a: FintechAccount) => void }) {
  const [ref, state] = useReveal<HTMLElement>();
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-sm">
        <span className="font-medium">{account.name}</span>
        {account.type ? <span className="text-xs text-muted-foreground">{account.type}</span> : null}
      </span>
      <span className="text-2xl font-semibold tabular-nums tracking-tight">{money(account.balance)}</span>
      {account.mask ? <span className="text-xs tabular-nums text-muted-foreground" dir="ltr">•••• {account.mask}</span> : null}
      {account.series ? <Sparkline series={account.series} state={state} /> : null}
    </>
  );
  const cls = "flex w-full flex-col items-start gap-2 rounded-xl border border-border bg-card p-4 text-start text-card-foreground";
  return (
    <li ref={ref as React.RefObject<HTMLLIElement>} data-slot="fintech-account" data-reveal={state} style={delay(index)} className={cn("list-none", revealClass)}>
      {onSelect ? (
        <button type="button" onClick={() => onSelect(account)} className={cn(cls, "transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
          {body}
        </button>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

/* ───────────────────────── component ───────────────────────── */

export function FintechOverview({
  balance,
  accounts,
  cashflow,
  spending,
  transactions,
  currency = "USD",
  locale,
  onSelectAccount,
  onSelectTransaction,
  title = "Overview",
  actions,
  labels: labelOverrides,
  headingLevel = 1,
  className,
  ...props
}: FintechOverviewProps) {
  const labels = { ...defaultFintechLabels, ...labelOverrides };
  const fmt = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const fmtWhole = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }), [locale, currency]);
  const pct = React.useMemo(() => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }), [locale]);
  const dateFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }), [locale]);
  const money = (n: number) => fmt.format(n);

  const H1 = `h${headingLevel}` as "h1";
  const H2 = `h${headingLevel + 1}` as "h2";
  const id = React.useId();

  const [totalRef, total] = useCountUp(balance.total);
  const up = balance.change >= 0;
  const [headRef, headState] = useReveal<HTMLDivElement>();
  const [cfRef, cfState] = useReveal<HTMLElement>();
  const [spRef, spState] = useReveal<HTMLElement>();
  const [txRef, txState] = useReveal<HTMLElement>();

  const peak = Math.max(1, ...cashflow.flatMap((c) => [c.income, c.spend]));
  const spendTotal = spending.reduce((s, c) => s + c.value, 0) || 1;
  const section = "flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground";

  return (
    <div data-slot="fintech-overview" className={cn("mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 sm:p-6", className)} {...props}>
      <div ref={headRef} data-reveal={headState} className={cn("flex flex-wrap items-end justify-between gap-4", revealClass)}>
        <div className="flex flex-col gap-1">
          <H1 className="text-sm font-medium text-muted-foreground">{title}</H1>
          <p className="text-sm text-muted-foreground">{labels.totalBalance}</p>
          <p
            ref={totalRef as React.RefObject<HTMLParagraphElement>}
            data-slot="fintech-total"
            aria-label={money(balance.total)}
            className="text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl"
          >
            <span aria-hidden="true">{money(total)}</span>
          </p>
          <p data-slot="fintech-change" className={cn("inline-flex items-center gap-1 text-sm font-medium tabular-nums", up ? "text-chart-3" : "text-destructive")}>
            <span aria-hidden="true">{up ? "▲" : "▼"}</span>
            <span className="sr-only">{up ? labels.up : labels.down}</span>
            {pct.format(Math.abs(balance.change) / 100)}
            <span className="font-normal text-muted-foreground">{balance.periodLabel ?? labels.period}</span>
          </p>
        </div>
        {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
      </div>

      <section aria-labelledby={`${id}-accounts`} className="flex flex-col gap-3">
        <H2 id={`${id}-accounts`} className="text-sm font-medium">{labels.accounts}</H2>
        <ul className="m-0 grid grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a, i) => (
            <AccountCard key={a.id} account={a} index={i} money={fmtWhole.format.bind(fmtWhole)} onSelect={onSelectAccount} />
          ))}
        </ul>
      </section>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section ref={cfRef} data-reveal={cfState} aria-labelledby={`${id}-cf`} className={cn(section, revealClass)}>
          <div className="flex items-center justify-between gap-2">
            <H2 id={`${id}-cf`} className="text-sm font-medium">{labels.cashflow}</H2>
            <span className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-chart-1" />{labels.income}</span>
              <span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-chart-2" />{labels.spend}</span>
            </span>
          </div>
          <div aria-hidden="true" data-slot="fintech-bars" className="grid h-44 items-end gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(cashflow.length, 1)}, minmax(0, 1fr))` }}>
            {cashflow.map((c, i) => (
              <div key={c.label} className="flex h-full flex-col justify-end gap-1">
                <div className="flex h-full items-end justify-center gap-1">
                  {([["income", "bg-chart-1"], ["spend", "bg-chart-2"]] as const).map(([k, color]) => (
                    <span
                      key={k}
                      data-reveal={cfState}
                      style={{ height: `${(c[k] / peak) * 100}%`, transitionDelay: `calc(var(--stagger-base) * ${Math.min(i, 8)})` }}
                      className={cn("w-full max-w-5 origin-bottom rounded-t-md transition-transform duration-(--duration-slow) ease-(--ease-enter) data-[reveal=armed]:scale-y-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:scale-y-100", color)}
                    />
                  ))}
                </div>
                <span className="text-center text-xs text-muted-foreground">{c.label}</span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <caption>{labels.cashflow}</caption>
            <thead><tr><th>{labels.period_}</th><th>{labels.income}</th><th>{labels.spend}</th></tr></thead>
            <tbody>{cashflow.map((c) => <tr key={c.label}><th scope="row">{c.label}</th><td>{money(c.income)}</td><td>{money(c.spend)}</td></tr>)}</tbody>
          </table>
        </section>

        <section ref={spRef} data-reveal={spState} aria-labelledby={`${id}-sp`} style={delay(1)} className={cn(section, revealClass)}>
          <H2 id={`${id}-sp`} className="text-sm font-medium">{labels.spending}</H2>
          <div aria-hidden="true" data-slot="fintech-split" className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {spending.map((s, i) => (
              <span
                key={s.label}
                data-reveal={spState}
                style={{ width: `${(s.value / spendTotal) * 100}%`, transitionDelay: `calc(var(--stagger-base) * ${Math.min(i, 8)})` }}
                className={cn("origin-[left_center] transition-transform duration-(--duration-slow) ease-(--ease-enter) data-[reveal=armed]:scale-x-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:scale-x-100 rtl:origin-[right_center]", segmentColors[i % segmentColors.length])}
              />
            ))}
          </div>
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {spending.map((s, i) => (
              <li key={s.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2"><i aria-hidden="true" className={cn("size-2 rounded-full", segmentColors[i % segmentColors.length])} />{s.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {fmtWhole.format(s.value)} <span className="text-xs">({pct.format(s.value / spendTotal)})</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section ref={txRef} data-reveal={txState} aria-labelledby={`${id}-tx`} className={cn(section, "gap-2", revealClass)}>
        <H2 id={`${id}-tx`} className="text-sm font-medium">{labels.transactions}</H2>
        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">{labels.empty}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {transactions.map((t, i) => {
              const out = t.amount < 0;
              const row = (
                <>
                  <span className="flex min-w-0 flex-1 flex-col text-start">
                    <span className="truncate text-sm font-medium">{t.merchant}</span>
                    <span className="truncate text-xs text-muted-foreground">
                      {t.category} · {dateFmt.format(new Date(t.date))}
                      {t.pending ? <> · <span className="font-medium">{labels.pending}</span></> : null}
                    </span>
                  </span>
                  <span className={cn("shrink-0 text-sm font-medium tabular-nums", out ? "text-card-foreground" : "text-chart-3")} dir="ltr">
                    <span aria-hidden={out ? true : undefined}>{fmt.format(t.amount)}</span>
                    {out ? <span className="sr-only">{labels.minus} {fmt.format(Math.abs(t.amount))}</span> : null}
                  </span>
                </>
              );
              const cls = "flex w-full items-center justify-between gap-4 py-3";
              return (
                <li key={t.id} data-slot="fintech-transaction" data-reveal={txState} style={delay(i)} className={revealClass}>
                  {onSelectTransaction ? (
                    <button type="button" onClick={() => onSelectTransaction(t)} className={cn(cls, "rounded-md px-2 transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring")}>
                      {row}
                    </button>
                  ) : (
                    <div className={cls}>{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default FintechOverview;
