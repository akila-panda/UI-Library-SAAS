"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { duration, stagger } from "@/lib/motion";
import { BorderBeam } from "@/components/ui/border-beam";
import { NumberTicker } from "@/components/ui/number-ticker";

export interface UsageAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface UsageTier {
  /** This tier covers usage up to and including this number. */
  upTo: number;
  /** Price per month, or `null` for "contact us". */
  price: number | null;
}

export interface PricingUsageSliderProps extends Omit<React.ComponentProps<"section">, "title" | "onChange"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Usage values the slider snaps to, ascending (e.g. [10000, 50000, 100000]). */
  stops: number[];
  /** Price for each usage range. The first tier whose `upTo` covers the usage applies. */
  tiers: UsageTier[];
  /** Noun after the usage number. @default "requests" */
  unit?: string;
  /** Selected stop index (controlled). */
  value?: number;
  /** @default 1 */
  defaultValue?: number;
  onValueChange?: (usage: number, price: number | null) => void;
  /** @default "$" */
  currency?: string;
  /** Number formatting locale. @default browser */
  locale?: string;
  /** Show the effective price per 1,000 units. @default true */
  showUnitCost?: boolean;
  features?: string[];
  cta: UsageAction;
  /** Shown instead of `cta` when the tier price is `null`. */
  customCta?: UsageAction;
  /** Footnote under the card. */
  note?: React.ReactNode;
  beamProps?: Omit<React.ComponentProps<typeof BorderBeam>, "children">;
  labels?: Partial<{ usage: string; perMonth: string; custom: string; perThousand: string; announce: string }>;
}

const defaults = { usage: "Monthly usage", perMonth: "/month", custom: "Custom", perThousand: "per 1,000", announce: "{usage}: {price}" };
const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function priceFor(usage: number, tiers: UsageTier[]): number | null {
  const t = tiers.find((x) => usage <= x.upTo) ?? tiers[tiers.length - 1];
  return t ? t.price : null;
}

export function PricingUsageSlider({
  title,
  description,
  stops,
  tiers,
  unit = "requests",
  value,
  defaultValue = 1,
  onValueChange,
  currency = "$",
  locale,
  showUnitCost = true,
  features,
  cta,
  customCta,
  note,
  beamProps,
  labels: labelsProp,
  className,
  ...props
}: PricingUsageSliderProps) {
  const labels = { ...defaults, ...labelsProp };
  const id = React.useId();
  const [inner, setInner] = React.useState(Math.min(defaultValue, stops.length - 1));
  const index = Math.min(value ?? inner, stops.length - 1);
  const usage = stops[index];
  const price = priceFor(usage, tiers);
  const prev = React.useRef(price ?? 0);
  const from = prev.current;
  React.useEffect(() => {
    if (price !== null) prev.current = price;
  }, [price]);

  const nf = React.useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const compact = React.useMemo(() => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }), [locale]);
  const usageText = `${nf.format(usage)} ${unit}`;
  const action = price === null && customCta ? customCta : cta;
  const ctaClass = cn(
    "mt-6 inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90",
    focus,
  );

  const change = (i: number) => {
    if (value === undefined) setInner(i);
    onValueChange?.(stops[i], priceFor(stops[i], tiers));
  };

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto max-w-4xl">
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

        <div style={step(2)} className={cn(enter, "relative mt-12 grid gap-8 overflow-hidden rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-xl shadow-foreground/5 sm:p-8 md:grid-cols-[1.2fr_1fr]")}>
          <div className="flex flex-col justify-center">
            <label htmlFor={`${id}-range`} className="text-sm font-medium text-muted-foreground">
              {labels.usage}
            </label>
            <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight">{usageText}</p>
            <input
              id={`${id}-range`}
              type="range"
              min={0}
              max={stops.length - 1}
              step={1}
              value={index}
              onChange={(e) => change(Number(e.target.value))}
              aria-valuetext={`${usageText}, ${price === null ? labels.custom : `${currency}${nf.format(price)}${labels.perMonth}`}`}
              className={cn("mt-6 h-2 w-full cursor-pointer accent-primary", focus)}
            />
            <div className="mt-2 flex justify-between text-xs tabular-nums text-muted-foreground" aria-hidden="true">
              <span>{compact.format(stops[0])}</span>
              <span>{compact.format(stops[stops.length - 1])}</span>
            </div>
          </div>

          <div className="flex flex-col rounded-lg bg-muted/50 p-5">
            {price === null ? (
              <p className="text-4xl font-semibold tracking-tight">{labels.custom}</p>
            ) : (
              <p className="flex items-baseline gap-1.5">
                <span className="text-4xl font-semibold tabular-nums tracking-tight">
                  <NumberTicker key={price} value={price} from={from} prefix={currency} locale={locale} duration={duration.slow} />
                </span>
                <span className="text-sm text-muted-foreground">{labels.perMonth}</span>
              </p>
            )}
            <p className="mt-1 h-5 text-xs tabular-nums text-muted-foreground">
              {showUnitCost && price !== null && price > 0 ? `≈ ${currency}${((price / usage) * 1000).toFixed(2)} ${labels.perThousand}` : null}
            </p>
            {features?.length ? (
              <ul className="mt-4 grid gap-2 text-sm">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
            ) : null}
            {action.href ? (
              <a href={action.href} target={action.target} rel={action.rel ?? (action.target === "_blank" ? "noopener noreferrer" : undefined)} onClick={action.onClick} className={ctaClass}>
                {action.label}
              </a>
            ) : (
              <button type="button" onClick={action.onClick} className={ctaClass}>
                {action.label}
              </button>
            )}
          </div>
          <BorderBeam {...beamProps} />
        </div>
        {note ? <p className="mt-6 text-center text-sm text-muted-foreground">{note}</p> : null}
      </div>
    </section>
  );
}
