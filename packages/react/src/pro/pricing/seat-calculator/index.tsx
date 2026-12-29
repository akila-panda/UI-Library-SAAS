"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { duration, stagger } from "@/lib/motion";
import { BorderBeam } from "@/components/ui/border-beam";
import { NumberTicker } from "@/components/ui/number-ticker";

export type SeatBilling = "monthly" | "yearly";

export interface SeatPlan {
  id: string;
  name: string;
  description?: React.ReactNode;
  /** Price per seat per month for each billing period. */
  price: { monthly: number; yearly: number };
  /** @default 1 */
  minSeats?: number;
  /** @default 100 */
  maxSeats?: number;
  features?: string[];
}

export interface SeatVolumeDiscount {
  /** Applies from this many seats. */
  from: number;
  /** Percent off the seat price. */
  percent: number;
}

export interface SeatSelection {
  planId: string;
  seats: number;
  billing: SeatBilling;
  /** Total per month after discounts. */
  monthlyTotal: number;
}

export interface PricingSeatCalculatorProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  plans: SeatPlan[];
  volumeDiscounts?: SeatVolumeDiscount[];
  defaultPlan?: string;
  /** @default 5 */
  defaultSeats?: number;
  /** @default "yearly" */
  defaultBilling?: SeatBilling;
  /** Called when the person presses the checkout button. */
  onCheckout?: (selection: SeatSelection) => void;
  /** Checkout button text. @default "Continue" */
  checkoutLabel?: string;
  /** @default "$" */
  currency?: string;
  locale?: string;
  note?: React.ReactNode;
  beamProps?: Omit<React.ComponentProps<typeof BorderBeam>, "children">;
  labels?: Partial<{
    plan: string;
    seats: string;
    billing: string;
    monthly: string;
    yearly: string;
    increase: string;
    decrease: string;
    perMonth: string;
    discount: string;
    saving: string;
    billedYearly: string;
    seatUnit: string;
  }>;
}

const defaults = {
  plan: "Plan",
  seats: "Seats",
  billing: "Billing period",
  monthly: "Monthly",
  yearly: "Yearly",
  increase: "Add a seat",
  decrease: "Remove a seat",
  perMonth: "/month",
  discount: "Volume discount",
  saving: "You save {amount} a year",
  billedYearly: "Billed {amount} yearly",
  seatUnit: "per seat",
};
const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function PricingSeatCalculator({
  title,
  description,
  plans,
  volumeDiscounts = [],
  defaultPlan,
  defaultSeats = 5,
  defaultBilling = "yearly",
  onCheckout,
  checkoutLabel = "Continue",
  currency = "$",
  locale,
  note,
  beamProps,
  labels: labelsProp,
  className,
  ...props
}: PricingSeatCalculatorProps) {
  const l = { ...defaults, ...labelsProp };
  const id = React.useId();
  const [planId, setPlanId] = React.useState(defaultPlan ?? plans[0]?.id);
  const plan = plans.find((p) => p.id === planId) ?? plans[0];
  const min = plan.minSeats ?? 1;
  const max = plan.maxSeats ?? 100;
  const [seatsRaw, setSeats] = React.useState(defaultSeats);
  const [draft, setDraft] = React.useState<string | null>(null);
  const [billing, setBilling] = React.useState<SeatBilling>(defaultBilling);
  const seats = clamp(seatsRaw, min, max);

  const nf = React.useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }), [locale]);
  const money = (n: number) => `${currency}${nf.format(Math.round(n))}`;
  const percent = volumeDiscounts.filter((d) => seats >= d.from).reduce((m, d) => Math.max(m, d.percent), 0);
  const seatPrice = plan.price[billing] * (1 - percent / 100);
  const monthly = seatPrice * seats;
  const yearlySaving = billing === "yearly" ? (plan.price.monthly - plan.price.yearly) * (1 - percent / 100) * seats * 12 : 0;

  const prev = React.useRef(monthly);
  const from = prev.current;
  React.useEffect(() => {
    prev.current = monthly;
  }, [monthly]);

  const commit = (n: number) => {
    setSeats(clamp(Math.round(n) || min, min, max));
    setDraft(null);
  };
  const btn = cn("grid size-10 place-items-center rounded-lg border border-border text-lg transition-colors duration-(--duration-instant) hover:bg-muted disabled:pointer-events-none disabled:opacity-40", focus);

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-center gap-4 text-center">
          {title ? (
            <h2 style={step(0)} className={cn(enter, "text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl")}>
              {title}
            </h2>
          ) : null}
          {description ? (
            <p style={step(1)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-[1.3fr_1fr]">
          <div style={step(2)} className={cn(enter, "grid gap-8 rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground sm:p-8")}>
            {plans.length > 1 ? (
              <fieldset>
                <legend className="mb-3 text-sm font-medium text-muted-foreground">{l.plan}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {plans.map((p) => (
                    <label
                      key={p.id}
                      className="relative flex cursor-pointer flex-col rounded-lg border border-border p-4 transition-colors duration-(--duration-fast) has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
                    >
                      <input
                        type="radio"
                        name={`${id}-plan`}
                        value={p.id}
                        checked={p.id === plan.id}
                        onChange={() => setPlanId(p.id)}
                        className="sr-only"
                      />
                      <span className="font-medium">{p.name}</span>
                      <span className="text-sm tabular-nums text-muted-foreground">
                        {money(p.price[billing])} {l.seatUnit}
                      </span>
                      {p.description ? <span className="mt-1 text-xs text-muted-foreground">{p.description}</span> : null}
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : null}

            <div>
              <label htmlFor={`${id}-seats`} className="text-sm font-medium text-muted-foreground">
                {l.seats}
              </label>
              <div className="mt-3 flex items-center gap-3">
                <button type="button" aria-label={l.decrease} disabled={seats <= min} onClick={() => commit(seats - 1)} className={btn}>
                  <span aria-hidden="true">−</span>
                </button>
                <input
                  id={`${id}-seats`}
                  type="number"
                  inputMode="numeric"
                  min={min}
                  max={max}
                  value={draft ?? seats}
                  onChange={(e) => setDraft(e.target.value)}
                  onBlur={() => draft !== null && commit(Number(draft))}
                  onKeyDown={(e) => e.key === "Enter" && draft !== null && commit(Number(draft))}
                  className={cn("h-10 w-24 rounded-lg border border-input bg-background text-center text-lg font-medium tabular-nums", focus)}
                />
                <button type="button" aria-label={l.increase} disabled={seats >= max} onClick={() => commit(seats + 1)} className={btn}>
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              <input
                type="range"
                aria-label={l.seats}
                min={min}
                max={max}
                value={seats}
                onChange={(e) => commit(Number(e.target.value))}
                className={cn("mt-5 h-2 w-full cursor-pointer accent-primary", focus)}
              />
            </div>

            <fieldset>
              <legend className="sr-only">{l.billing}</legend>
              <div className="inline-flex rounded-full border border-border bg-muted/50 p-1">
                {(["monthly", "yearly"] as const).map((v) => (
                  <label key={v} className="relative cursor-pointer">
                    <input type="radio" name={`${id}-billing`} value={v} checked={billing === v} onChange={() => setBilling(v)} className="peer sr-only" />
                    <span
                      className={cn(
                        "block rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-(--duration-fast) peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                        billing === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {l[v]}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div style={step(3)} className={cn(enter, "relative flex flex-col overflow-hidden rounded-[var(--radius)] border border-primary/40 bg-card p-6 text-card-foreground shadow-xl shadow-primary/10 sm:p-8")}>
            <p className="text-sm text-muted-foreground">{plan.name}</p>
            <p className="mt-2 flex items-baseline gap-1.5">
              <span className="text-5xl font-semibold tabular-nums tracking-tight">
                <NumberTicker key={Math.round(monthly)} value={Math.round(monthly)} from={Math.round(from)} prefix={currency} locale={locale} duration={duration.slow} />
              </span>
              <span className="text-sm text-muted-foreground">{l.perMonth}</span>
            </p>
            <p className="mt-1 min-h-5 text-xs tabular-nums text-muted-foreground">
              {billing === "yearly" ? l.billedYearly.replace("{amount}", money(monthly * 12)) : null}
            </p>

            <dl className="mt-5 grid gap-2 border-t border-border pt-5 text-sm tabular-nums">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">
                  {nf.format(seats)} × {money(plan.price[billing])}
                </dt>
                <dd>{money(plan.price[billing] * seats)}</dd>
              </div>
              {percent > 0 ? (
                <div className="flex justify-between gap-4 text-primary">
                  <dt>
                    {l.discount} ({percent}%)
                  </dt>
                  <dd>−{money(plan.price[billing] * seats - monthly)}</dd>
                </div>
              ) : null}
            </dl>
            {yearlySaving > 0 ? <p className="mt-3 text-sm text-primary">{l.saving.replace("{amount}", money(yearlySaving))}</p> : null}

            {plan.features?.length ? (
              <ul className="mt-5 grid gap-2 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            ) : null}

            <button
              type="button"
              onClick={() => onCheckout?.({ planId: plan.id, seats, billing, monthlyTotal: monthly })}
              className={cn("mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90", focus)}
            >
              {checkoutLabel}
            </button>
            <BorderBeam {...beamProps} />
          </div>
        </div>
        {note ? <p className="mt-6 text-center text-sm text-muted-foreground">{note}</p> : null}
      </div>
    </section>
  );
}
