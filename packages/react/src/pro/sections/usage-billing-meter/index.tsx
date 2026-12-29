"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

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
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setState("shown");
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

/* ───────────────────────── public types ───────────────────────── */

export type UsageStatus = "ok" | "warning" | "over" | "limit";
type DateInput = Date | string | number;

export interface UsagePlan {
  name: string;
  /** Price per interval in major units (e.g. 49 for $49.00). */
  price: number;
  interval: "month" | "year";
  /** ISO 4217 code. */
  currency: string;
  periodStart: DateInput;
  renewsAt: DateInput;
}

export interface UsageMeterItem {
  id: string;
  label: string;
  description?: string;
  used: number;
  /** Amount included in the plan. `null` means unlimited. */
  included: number | null;
  /** Plural unit name shown after numbers, e.g. "requests". */
  unit?: string;
  /** Price in major units for each `overagePer` units over the limit. Leave out for a hard limit. */
  overageRate?: number;
  /** How many units one `overageRate` covers. Default 1. */
  overagePer?: number;
}

export interface UsageBillingLabels {
  title: string;
  plan: string;
  renews: string;
  upgrade: string;
  manage: string;
  meters: string;
  ofIncluded: string;
  unlimited: string;
  percentUsed: string;
  overBy: string;
  ok: string;
  warning: string;
  over: string;
  limit: string;
  pace: string;
  paceOver: string;
  overageCost: string;
  overageRate: string;
  addMore: string;
  addMoreFor: string;
  estimate: string;
  basePlan: string;
  overage: string;
  estimatedTotal: string;
  attention: string;
  allGood: string;
  perInterval: string;
  interval: { month: string; year: string };
}

export const defaultUsageBillingLabels: UsageBillingLabels = {
  title: "Usage & billing",
  plan: "{plan} plan",
  renews: "Renews {date}",
  upgrade: "Upgrade plan",
  manage: "Manage billing",
  meters: "Usage this period",
  ofIncluded: "{used} of {included} {unit}",
  unlimited: "{used} {unit} · unlimited",
  percentUsed: "{n}% used",
  overBy: "{n} {unit} over",
  ok: "On track",
  warning: "Near limit",
  over: "Over limit",
  limit: "Limit reached",
  pace: "On pace for about {n} {unit} by {date}",
  paceOver: "At this pace you will go over by about {n} {unit}",
  overageCost: "Overage so far: {amount}",
  overageRate: "{amount} per {per} {unit} over",
  addMore: "Add more",
  addMoreFor: "Add more {label}",
  estimate: "Estimated next invoice",
  basePlan: "{plan} plan",
  overage: "Overage · {label}",
  estimatedTotal: "Estimated total",
  attention: "{n} of {total} meters need attention",
  allGood: "All usage is within your plan",
  perInterval: "{price} / {interval}",
  interval: { month: "month", year: "year" },
};

export interface UsageBillingMeterProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  plan: UsagePlan;
  meters: UsageMeterItem[];
  onUpgrade?: () => void;
  onManage?: () => void;
  /** Shown on meters that are near or over their limit. */
  onAddMore?: (meterId: string) => void;
  /** Fraction of the limit at which a meter turns to "near limit". Default 0.8. */
  warnAt?: number;
  /** "Today", for the pace forecast and days left. Pass it for stable server and client output. */
  now?: DateInput;
  locale?: string;
  labels?: Partial<UsageBillingLabels>;
  headingLevel?: 1 | 2 | 3;
}

/* ───────────────────────── maths (whole minor units, so sums never drift) ───────────────────────── */

const minorDigits = (currency: string, locale?: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;

const fill = (text: string, vars: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

const time = (d: DateInput) => new Date(d).getTime();

/** Overage cost per meter, base price and estimated total, all in major units. */
export function calculateUsage(
  plan: Pick<UsagePlan, "price" | "currency">,
  meters: Pick<UsageMeterItem, "id" | "used" | "included" | "overageRate" | "overagePer">[],
  locale?: string,
) {
  const f = 10 ** minorDigits(plan.currency, locale);
  const lines = meters.map((m) => {
    const extra = m.included === null || m.overageRate === undefined ? 0 : Math.max(0, m.used - m.included);
    const per = m.overagePer && m.overagePer > 0 ? m.overagePer : 1;
    const cost = Math.round((extra * (m.overageRate ?? 0) * f) / per);
    return { id: m.id, extra, cost };
  });
  const base = Math.round(plan.price * f);
  const overageTotal = lines.reduce((s, l) => s + l.cost, 0);
  return {
    base: base / f,
    overage: Object.fromEntries(lines.map((l) => [l.id, l.cost / f])) as Record<string, number>,
    overageUnits: Object.fromEntries(lines.map((l) => [l.id, l.extra])) as Record<string, number>,
    overageTotal: overageTotal / f,
    total: (base + overageTotal) / f,
  };
}

/** Straight-line forecast of the period total. Returns `null` when it is too early or the dates are invalid. */
export function projectUsage(used: number, periodStart: DateInput, renewsAt: DateInput, now: DateInput) {
  const start = time(periodStart);
  const end = time(renewsAt);
  const at = time(now);
  if (![start, end, at].every(Number.isFinite) || end <= start) return null;
  const elapsed = (at - start) / (end - start);
  if (elapsed < 0.1 || elapsed >= 1 || used <= 0) return null;
  return Math.round(used / elapsed);
}

/** Status of one meter. Meters with no overage rate are hard limits. */
export function meterStatus(m: Pick<UsageMeterItem, "used" | "included" | "overageRate">, warnAt = 0.8): UsageStatus {
  if (m.included === null) return "ok";
  const ratio = m.included === 0 ? (m.used > 0 ? Infinity : 0) : m.used / m.included;
  if (m.overageRate === undefined) {
    if (ratio >= 1) return "limit";
  } else if (ratio > 1) return "over";
  return ratio >= warnAt ? "warning" : "ok";
}

const symbol: Record<UsageStatus, string> = { ok: "✓", warning: "!", over: "▲", limit: "■" };
const badgeClass: Record<UsageStatus, string> = {
  ok: "bg-muted text-muted-foreground",
  warning: "bg-chart-4/15 text-foreground",
  over: "bg-destructive/10 text-destructive",
  limit: "bg-destructive/10 text-destructive",
};
const fillClass: Record<UsageStatus, string> = {
  ok: "bg-primary",
  warning: "bg-chart-4",
  over: "bg-destructive",
  limit: "bg-destructive",
};

const btn =
  "inline-flex items-center justify-center rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/* ───────────────────────── component ───────────────────────── */

export function UsageBillingMeter({
  plan,
  meters,
  onUpgrade,
  onManage,
  onAddMore,
  warnAt = 0.8,
  now,
  locale,
  labels: labelOverrides,
  headingLevel = 2,
  className,
  ...props
}: UsageBillingMeterProps) {
  const labels = { ...defaultUsageBillingLabels, ...labelOverrides, interval: { ...defaultUsageBillingLabels.interval, ...labelOverrides?.interval } };
  const H = `h${headingLevel}` as "h2";
  const Sub = `h${Math.min(headingLevel + 1, 6)}` as "h3";
  const id = React.useId();
  const [ref, state] = useReveal<HTMLElement>();

  const nf = React.useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }), [locale]);
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency: plan.currency }), [locale, plan.currency]);
  const dateFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }), [locale]);
  const rel = React.useMemo(() => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }), [locale]);
  const when = (d: DateInput) => (Number.isFinite(time(d)) ? dateFmt.format(new Date(d)) : "");

  const today = now ?? Date.now();
  const daysLeft = Math.ceil((time(plan.renewsAt) - time(today)) / 86_400_000);
  const calc = React.useMemo(() => calculateUsage(plan, meters, locale), [plan, meters, locale]);
  const rows = meters.map((m) => ({ m, status: meterStatus(m, warnAt) }));
  const flagged = rows.filter((r) => r.status !== "ok").length;
  const overageRows = meters.filter((m) => calc.overage[m.id] > 0);
  const renews = when(plan.renewsAt);

  return (
    <section
      ref={ref}
      data-slot="usage-billing-meter"
      data-reveal={state === "idle" ? undefined : state}
      aria-labelledby={`${id}-title`}
      className={cn("group/usage mx-auto w-full max-w-3xl rounded-xl border border-border bg-card p-6 text-card-foreground", className)}
      {...props}
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <H id={`${id}-title`} className="text-lg font-semibold tracking-tight">
            {labels.title}
          </H>
          <p className="mt-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{fill(labels.plan, { plan: plan.name })}</span>
            {" · "}
            <span dir="ltr">{fill(labels.perInterval, { price: money.format(plan.price), interval: labels.interval[plan.interval] })}</span>
          </p>
          {renews ? (
            <p className="text-sm text-muted-foreground">
              {fill(labels.renews, { date: renews })}
              {Number.isFinite(daysLeft) && daysLeft >= 0 ? ` (${rel.format(daysLeft, "day")})` : ""}
            </p>
          ) : null}
        </div>
        {onUpgrade || onManage ? (
          <div className="flex flex-wrap gap-2">
            {onManage ? (
              <button type="button" onClick={onManage} data-slot="usage-manage" className={cn(btn, "border border-border bg-background hover:bg-muted")}>
                {labels.manage}
              </button>
            ) : null}
            {onUpgrade ? (
              <button type="button" onClick={onUpgrade} data-slot="usage-upgrade" className={cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90")}>
                {labels.upgrade}
              </button>
            ) : null}
          </div>
        ) : null}
      </header>

      <p role="status" data-slot="usage-summary" className="mt-6 text-sm text-muted-foreground">
        {flagged ? fill(labels.attention, { n: flagged, total: meters.length }) : labels.allGood}
      </p>

      <ul aria-label={labels.meters} className="mt-2 divide-y divide-border">
        {rows.map(({ m, status }, i) => {
          const unit = m.unit ?? "";
          const included = m.included;
          const ratio = included === null ? 0 : included === 0 ? (m.used > 0 ? 1 : 0) : m.used / included;
          const pct = Math.round(ratio * 100);
          const projected = included === null ? null : projectUsage(m.used, plan.periodStart, plan.renewsAt, today);
          const extra = calc.overageUnits[m.id];
          const lid = `${id}-m${i}`;
          const usedText = included === null ? fill(labels.unlimited, { used: nf.format(m.used), unit }) : fill(labels.ofIncluded, { used: nf.format(m.used), included: nf.format(included), unit });
          const valueText = included === null ? usedText : `${usedText}, ${fill(labels.percentUsed, { n: pct })}${m.used > included ? `, ${fill(labels.overBy, { n: nf.format(m.used - included), unit })}` : ""}`;
          return (
            <li key={m.id} data-status={status} className="grid gap-2 py-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <div className="min-w-0">
                  <Sub id={`${lid}-l`} className="text-sm font-medium">
                    {m.label}
                  </Sub>
                  {m.description ? <p className="text-sm text-muted-foreground">{m.description}</p> : null}
                </div>
                <p className="text-sm tabular-nums">
                  <span dir="ltr" className="inline-block">
                    {usedText}
                  </span>
                </p>
              </div>

              {included !== null ? (
                <div
                  role="meter"
                  aria-labelledby={`${lid}-l`}
                  aria-valuemin={0}
                  aria-valuemax={included > 0 ? included : 1}
                  aria-valuenow={included > 0 ? Math.min(m.used, included) : m.used > 0 ? 1 : 0}
                  aria-valuetext={valueText}
                  data-slot="usage-meter"
                  className="h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    data-slot="usage-fill"
                    className={cn(
                      "h-full w-full origin-left scale-x-(--p) transition-[scale] duration-(--duration-slow) ease-(--ease-enter) rtl:origin-right",
                      "group-data-[reveal=armed]/usage:scale-x-0 motion-reduce:transition-none motion-reduce:group-data-[reveal=armed]/usage:scale-x-(--p)",
                      fillClass[status],
                    )}
                    style={{ "--p": Math.min(ratio, 1), transitionDelay: `calc(var(--stagger-base) * ${Math.min(i, 8)})` } as React.CSSProperties}
                  />
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium", badgeClass[status])}>
                  <span aria-hidden="true">{symbol[status]}</span>
                  {labels[status]}
                </span>
                {included !== null ? <span className="tabular-nums">{fill(labels.percentUsed, { n: pct })}</span> : null}
                {extra > 0 ? <span className="tabular-nums">{fill(labels.overBy, { n: nf.format(extra), unit })}</span> : null}
                {extra > 0 && calc.overage[m.id] > 0 ? <span>{fill(labels.overageCost, { amount: money.format(calc.overage[m.id]) })}</span> : null}
                {m.overageRate !== undefined && status !== "over" ? (
                  <span>{fill(labels.overageRate, { amount: money.format(m.overageRate), per: nf.format(m.overagePer ?? 1), unit })}</span>
                ) : null}
                {projected !== null && included !== null ? (
                  <span>
                    {projected > included
                      ? fill(labels.paceOver, { n: nf.format(projected - included), unit })
                      : fill(labels.pace, { n: nf.format(projected), unit, date: renews })}
                  </span>
                ) : null}
                {onAddMore && status !== "ok" ? (
                  <button
                    type="button"
                    data-slot="usage-add-more"
                    aria-label={fill(labels.addMoreFor, { label: m.label })}
                    onClick={() => onAddMore(m.id)}
                    className={cn(btn, "ms-auto border border-border bg-background px-2 py-1 text-xs text-foreground hover:bg-muted")}
                  >
                    {labels.addMore}
                  </button>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 border-t border-border pt-4">
        <Sub className="text-sm font-medium">{labels.estimate}</Sub>
        <dl data-slot="usage-estimate" className="mt-2 grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 text-sm tabular-nums">
          <dt className="text-muted-foreground">{fill(labels.basePlan, { plan: plan.name })}</dt>
          <dd dir="ltr" className="text-end">
            {money.format(calc.base)}
          </dd>
          {overageRows.map((m) => (
            <React.Fragment key={m.id}>
              <dt className="text-muted-foreground">{fill(labels.overage, { label: m.label })}</dt>
              <dd dir="ltr" className="text-end">
                {money.format(calc.overage[m.id])}
              </dd>
            </React.Fragment>
          ))}
          <dt className="mt-2 border-t border-border pt-2 font-medium">{labels.estimatedTotal}</dt>
          <dd dir="ltr" data-slot="usage-total" className="mt-2 border-t border-border pt-2 text-end font-semibold">
            {money.format(calc.total)}
          </dd>
        </dl>
      </div>
    </section>
  );
}

export default UsageBillingMeter;
