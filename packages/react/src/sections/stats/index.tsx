"use client";

import * as React from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface StatItem {
  /** Final number shown. */
  value: number;
  /** What the number measures. */
  label: React.ReactNode;
  /** Text before the number, e.g. "$". */
  prefix?: string;
  /** Text after the number, e.g. "k+" or "%". */
  suffix?: string;
  /** Fraction digits. @default 0 */
  decimals?: number;
  /** Supporting line under the number. */
  description?: React.ReactNode;
  /** Change versus the previous period, in percent. The sign sets the direction. */
  trend?: { value: number };
}

export interface StatsProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** `row`: open columns with a hairline rule. `cards`: bordered cards. @default "row" */
  variant?: "row" | "cards";
  /** The numbers to show. Items past the 8th appear together with the 8th. */
  stats: StatItem[];
  /** Optional heading above the stats. */
  title?: React.ReactNode;
  /** Optional lead text under the heading. */
  description?: React.ReactNode;
  /** BCP 47 locale for number formatting. @default the user's locale */
  locale?: string;
  /** Count up once when scrolled into view. Ignored with reduced motion. @default true */
  countUp?: boolean;
  /** Screen reader text for the trend direction. @default { up: "Up", down: "Down" } */
  trendLabels?: { up: string; down: string };
}

function useReveal(index: number) {
  const reducedMotion = useReducedMotion();
  return {
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.3 },
    transition: reducedMotion
      ? { ...reducedTransition }
      : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base },
  };
}

function Value({ stat, locale, countUp }: { stat: StatItem; locale?: string; countUp: boolean }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const { value, prefix = "", suffix = "", decimals = 0 } = stat;

  const format = React.useMemo(() => {
    const nf = new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return (n: number) => prefix + nf.format(n) + suffix;
  }, [locale, decimals, prefix, suffix]);

  const mv = useMotionValue(value);
  const text = useTransform(mv, format);

  React.useEffect(() => {
    if (!countUp || reducedMotion || !inView) return;
    mv.set(0);
    const controls = animate(mv, value, { duration: duration.hero, ease: ease.enter });
    return () => {
      controls.stop();
      mv.set(value);
    };
  }, [countUp, reducedMotion, inView, mv, value]);

  return (
    <>
      <motion.span ref={ref} aria-hidden="true">
        {text}
      </motion.span>
      <span className="sr-only">{format(value)}</span>
    </>
  );
}

function Trend({ trend, locale, labels }: { trend: { value: number }; locale?: string; labels: { up: string; down: string } }) {
  const up = trend.value >= 0;
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(trend.value) / 100);
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-foreground">
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("size-3", up ? "text-chart-3" : "text-destructive")}
      >
        {up ? <path d="M8 13V3m0 0L4 7m4-4 4 4" /> : <path d="M8 3v10m0 0-4-4m4 4 4-4" />}
      </svg>
      <span className="sr-only">{up ? labels.up : labels.down}</span>
      {pct}
    </span>
  );
}

function Cell({
  stat,
  index,
  variant,
  locale,
  countUp,
  labels,
}: {
  stat: StatItem;
  index: number;
  variant: "row" | "cards";
  locale?: string;
  countUp: boolean;
  labels: { up: string; down: string };
}) {
  const reveal = useReveal(index);
  const cards = variant === "cards";
  return (
    <motion.div
      {...reveal}
      className={cn(
        "flex min-w-0 flex-col gap-3",
        cards
          ? "rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-xs"
          : "border-s border-border ps-6",
      )}
    >
      <dl className={cn("flex flex-col gap-2", !cards && "flex-col-reverse")}>
        <dt className="text-sm text-muted-foreground">{stat.label}</dt>
        <dd
          className={cn(
            "font-semibold tracking-tight tabular-nums text-foreground",
            cards ? "text-3xl" : "text-4xl md:text-5xl",
          )}
        >
          <Value stat={stat} locale={locale} countUp={countUp} />
        </dd>
      </dl>
      {(stat.trend || stat.description) && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {stat.trend && <Trend trend={stat.trend} locale={locale} labels={labels} />}
          {stat.description && <p className="text-sm text-muted-foreground">{stat.description}</p>}
        </div>
      )}
    </motion.div>
  );
}

export function Stats({
  variant = "row",
  stats,
  title,
  description,
  locale,
  countUp = true,
  trendLabels = { up: "Up", down: "Down" },
  className,
  ...props
}: StatsProps) {
  const headingId = React.useId();
  const headReveal = useReveal(0);
  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-6xl px-6 py-16 text-foreground md:py-24", className)}
      {...props}
    >
      {(title || description) && (
        <motion.header {...headReveal} className="mb-12 max-w-2xl text-start">
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>}
        </motion.header>
      )}
      <div
        className={cn(
          "grid gap-y-10",
          variant === "cards"
            ? "grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4"
            : "grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-x-8",
        )}
      >
        {stats.map((stat, i) => (
          <Cell
            key={i}
            stat={stat}
            index={i}
            variant={variant}
            locale={locale}
            countUp={countUp}
            labels={trendLabels}
          />
        ))}
      </div>
    </section>
  );
}
