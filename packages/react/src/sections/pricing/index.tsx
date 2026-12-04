"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, spring, stagger } from "@/lib/motion";
import { BorderBeam } from "@/components/ui/border-beam";
import { NumberTicker } from "@/components/ui/number-ticker";

export type PricingBilling = "monthly" | "yearly";

export interface PricingAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface PricingPlan {
  id: string;
  name: string;
  description?: React.ReactNode;
  /** Per-month price for each billing period, or a string such as "Custom". */
  price: { monthly: number; yearly: number } | string;
  /** Text after the number. @default "/month" */
  priceSuffix?: string;
  features: string[];
  cta: PricingAction;
  /** Highlights the plan with a Border Beam. */
  featured?: boolean;
  /** Pill on a featured plan, e.g. "Most popular". */
  badge?: React.ReactNode;
}

export interface PricingComparison {
  /** Table caption (visually hidden). */
  caption?: string;
  /** One value per plan, in plan order. `true` / `false` render check / dash icons. */
  rows: { label: string; values: (boolean | string)[] }[];
}

export interface PricingLabels {
  monthly: string;
  yearly: string;
  /** Group name for the billing switch. */
  billing: string;
  /** Shown under the price when billing yearly. */
  billedYearly: string;
  /** Announced when the billing period changes, `{period}` is replaced. */
  announce: string;
  feature: string;
  included: string;
  notIncluded: string;
}

export interface PricingProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Three side-by-side tiers, or two tiers (pair with `comparison`). @default "three" */
  variant?: "three" | "two";
  title?: React.ReactNode;
  description?: React.ReactNode;
  plans: PricingPlan[];
  /** Controlled billing period. */
  billing?: PricingBilling;
  /** @default "monthly" */
  defaultBilling?: PricingBilling;
  onBillingChange?: (billing: PricingBilling) => void;
  /** Badge next to "Yearly", e.g. "Save 20%". */
  yearlySaving?: React.ReactNode;
  /** @default "$" */
  currency?: string;
  /** Number formatting locale. @default browser */
  locale?: string;
  /** Feature table shown below the plans. */
  comparison?: PricingComparison;
  /** Footnote under the plans. */
  note?: React.ReactNode;
  /** Props for the Border Beam on the featured plan. */
  beamProps?: Omit<React.ComponentProps<typeof BorderBeam>, "children">;
  labels?: Partial<PricingLabels>;
}

const defaultLabels: PricingLabels = {
  monthly: "Monthly",
  yearly: "Yearly",
  billing: "Billing period",
  billedYearly: "billed yearly",
  announce: "Showing {period} prices",
  feature: "Feature",
  included: "Included",
  notIncluded: "Not included",
};

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Check({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 8.5l3 3 6-7" />
    </svg>
  );
}

function BillingSwitch({
  value,
  onChange,
  labels,
  saving,
}: {
  value: PricingBilling;
  onChange: (v: PricingBilling) => void;
  labels: PricingLabels;
  saving?: React.ReactNode;
}) {
  const id = React.useId();
  const reduced = useReducedMotion();
  return (
    <fieldset className="inline-flex rounded-full border border-border bg-muted/50 p-1">
      <legend className="sr-only">{labels.billing}</legend>
      {(["monthly", "yearly"] as const).map((v) => {
        const on = value === v;
        return (
          <label key={v} className="relative inline-flex cursor-pointer items-center">
            <input type="radio" name={id} value={v} checked={on} onChange={() => onChange(v)} className="peer sr-only" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" />
            {on ? (
              <motion.span
                layoutId={`${id}-pill`}
                aria-hidden="true"
                className="absolute inset-0 rounded-full bg-foreground"
                transition={reduced ? { duration: 0 } : spring.snappy}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 inline-flex items-center gap-2 px-4 py-1.5 text-sm font-medium transition-colors duration-(--duration-fast)",
                on ? "text-background" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {labels[v]}
              {v === "yearly" && saving ? (
                <span className={cn("rounded-full px-2 py-0.5 text-xs", on ? "bg-background/20" : "bg-primary/15 text-primary")}>{saving}</span>
              ) : null}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

function Price({ plan, billing, currency, locale, labels }: { plan: PricingPlan; billing: PricingBilling; currency: string; locale?: string; labels: PricingLabels }) {
  const value = typeof plan.price === "string" ? null : plan.price[billing];
  const prev = React.useRef(value ?? 0);
  const from = prev.current;
  React.useEffect(() => {
    if (value !== null) prev.current = value;
  }, [value]);

  if (value === null) return <p className="text-4xl font-semibold tracking-tight">{plan.price as string}</p>;
  return (
    <div>
      <p className="flex items-baseline gap-1.5">
        <span className="text-4xl font-semibold tabular-nums tracking-tight">
          <NumberTicker key={billing} value={value} from={from} prefix={currency} locale={locale} duration={duration.slow} />
        </span>
        <span className="text-sm text-muted-foreground">{plan.priceSuffix ?? "/month"}</span>
      </p>
      <p className="mt-1 h-5 text-xs text-muted-foreground">{billing === "yearly" ? labels.billedYearly : null}</p>
    </div>
  );
}

function PlanCard({ plan, index, billing, currency, locale, labels, beamProps }: { plan: PricingPlan; index: number; billing: PricingBilling; currency: string; locale?: string; labels: PricingLabels; beamProps?: PricingProps["beamProps"] }) {
  const titleId = React.useId();
  const { label, href, target, rel, onClick } = plan.cta;
  const ctaClass = cn(
    "mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors duration-(--duration-instant)",
    plan.featured ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border hover:bg-muted",
    focus,
  );
  return (
    <li
      style={step(index + 1)}
      className={cn(
        enter,
        "relative flex flex-col rounded-[var(--radius)] border bg-card p-6 text-card-foreground",
        plan.featured ? "border-primary/40 shadow-xl shadow-primary/10" : "border-border",
      )}
    >
      <h3 id={titleId} className="flex items-center gap-2 text-base font-semibold">
        {plan.name}
        {plan.featured && plan.badge ? <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">{plan.badge}</span> : null}
      </h3>
      {plan.description ? <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p> : null}
      <div className="mt-5">
        <Price plan={plan} billing={billing} currency={currency} locale={locale} labels={labels} />
      </div>
      {href ? (
        <a href={href} target={target} rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)} onClick={onClick} aria-describedby={titleId} className={ctaClass}>
          {label}
        </a>
      ) : (
        <button type="button" onClick={onClick} aria-describedby={titleId} className={ctaClass}>
          {label}
        </button>
      )}
      <ul className="mt-6 grid gap-3 border-t border-border pt-6 text-sm">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3">
            <Check className="mt-0.5 text-primary" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {plan.featured ? <BorderBeam {...beamProps} /> : null}
    </li>
  );
}

function Cell({ value, labels }: { value: boolean | string; labels: PricingLabels }) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto text-primary" />
        <span className="sr-only">{labels.included}</span>
      </>
    );
  if (value === false)
    return (
      <>
        <span aria-hidden="true" className="text-muted-foreground">
          —
        </span>
        <span className="sr-only">{labels.notIncluded}</span>
      </>
    );
  return <span className="tabular-nums">{value}</span>;
}

export function Pricing({
  variant = "three",
  title,
  description,
  plans,
  billing: billingProp,
  defaultBilling = "monthly",
  onBillingChange,
  yearlySaving,
  currency = "$",
  locale,
  comparison,
  note,
  beamProps,
  labels: labelsProp,
  className,
  ...props
}: PricingProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const [inner, setInner] = React.useState<PricingBilling>(defaultBilling);
  const billing = billingProp ?? inner;
  const change = (v: PricingBilling) => {
    if (billingProp === undefined) setInner(v);
    onBillingChange?.(v);
  };
  const compId = React.useId();
  const hasPeriod = plans.some((p) => typeof p.price !== "string");

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto max-w-6xl">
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
          {hasPeriod ? (
            <div style={step(2)} className={cn(enter, "pt-4")}>
              <BillingSwitch value={billing} onChange={change} labels={labels} saving={yearlySaving} />
            </div>
          ) : null}
          <p role="status" className="sr-only">
            {labels.announce.replace("{period}", labels[billing])}
          </p>
        </div>

        <ul className={cn("mx-auto mt-12 grid gap-6", variant === "two" ? "max-w-4xl md:grid-cols-2" : "md:grid-cols-3")}>
          {plans.map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} index={i} billing={billing} currency={currency} locale={locale} labels={labels} beamProps={beamProps} />
          ))}
        </ul>

        {note ? <p className="mt-6 text-center text-sm text-muted-foreground">{note}</p> : null}

        {comparison ? (
          <div className="mx-auto mt-16 max-w-4xl">
            <div
              role="region"
              aria-label={comparison.caption ?? labels.feature}
              tabIndex={0}
              className={cn("overflow-x-auto rounded-[var(--radius)] border border-border", focus)}
            >
              <table className="w-full min-w-[32rem] border-collapse text-sm">
                <caption className="sr-only">{comparison.caption ?? labels.feature}</caption>
                <thead className="bg-muted/50">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-medium text-muted-foreground">
                      <span className="sr-only">{labels.feature}</span>
                    </th>
                    {plans.map((p) => (
                      <th key={p.id} scope="col" className="px-4 py-3 text-center font-semibold">
                        {p.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {comparison.rows.map((row, r) => (
                    <tr key={`${compId}-${r}`} className="border-t border-border">
                      <th scope="row" className="px-4 py-3 text-start font-normal text-muted-foreground">
                        {row.label}
                      </th>
                      {plans.map((p, i) => (
                        <td key={p.id} className="px-4 py-3 text-center">
                          {row.values[i] === undefined ? null : <Cell value={row.values[i]} labels={labels} />}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
