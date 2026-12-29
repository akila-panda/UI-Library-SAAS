"use client";

import * as React from "react";
import { animate, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ease, stagger } from "@/lib/motion";

export interface LogoItem {
  /** Company name. Read by assistive tech; the artwork is decorative. */
  name: string;
  /** Logo artwork, e.g. an inline SVG. Use theme colours so it can go greyscale. */
  logo: React.ReactNode;
  /** Makes the logo a link. */
  href?: string;
}

export interface LogoStat {
  /** Number to count up to. */
  value: number;
  /** Label under the number. */
  label: string;
  /** Text before the number. */
  prefix?: string;
  /** Text after the number. */
  suffix?: string;
  /** Decimal places. */
  decimals?: number;
}

export interface LogoCloudLogosStatsProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Small label above the title. */
  eyebrow?: React.ReactNode;
  /** Heading. */
  title?: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** The logos. */
  logos: LogoItem[];
  /** The stats shown under the logos. */
  stats: LogoStat[];
  /** Logo columns on large screens. */
  columns?: 3 | 4 | 6;
  /** Seconds the stats take to count up. */
  countDuration?: number;
  /** Number format locale. Defaults to the browser's. */
  locale?: string;
}

/** Reveal on scroll with tokens only: stays visible without JS, fades only under reduced motion (tokens zero the distance). */
const reveal =
  "group-data-[reveal=armed]/sec:translate-y-(--distance-reveal) group-data-[reveal=armed]/sec:opacity-0 " +
  "group-data-[reveal=seen]/sec:transition-[opacity,translate] group-data-[reveal=seen]/sec:duration-(--duration-slow) " +
  "group-data-[reveal=seen]/sec:ease-(--ease-enter) group-data-[reveal=seen]/sec:[transition-delay:calc(var(--stagger-base)*var(--i,0))]";

const cols = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 6: "lg:grid-cols-6" } as const;

function Counter({ stat, duration, locale, reduced }: { stat: LogoStat; duration: number; locale?: string; reduced: boolean }) {
  const { value, decimals = 0, prefix = "", suffix = "" } = stat;
  const ref = React.useRef<HTMLSpanElement>(null);
  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [locale, decimals],
  );
  const text = (n: number) => `${prefix}${fmt.format(n)}${suffix}`;

  React.useEffect(() => {
    const el = ref.current;
    if (!el || reduced || typeof IntersectionObserver === "undefined") return;
    el.textContent = text(0);
    let controls: { stop: () => void } | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      controls = animate(0, value, { duration, ease: ease.enter, onUpdate: (n) => (el.textContent = text(n)) });
    });
    io.observe(el);
    return () => {
      io.disconnect();
      controls?.stop();
      el.textContent = text(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration, reduced, fmt, prefix, suffix]);

  return (
    <>
      <span className="sr-only">{text(value)}</span>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {text(value)}
      </span>
    </>
  );
}

export function LogoCloudLogosStats({
  eyebrow,
  title,
  description,
  logos,
  stats,
  columns = 6,
  countDuration = 2,
  locale,
  className,
  ...props
}: LogoCloudLogosStatsProps) {
  const reduced = !!useReducedMotion();
  const titleId = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<"idle" | "armed" | "seen">("idle");

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setState("seen");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const i = (n: number) => ({ "--i": Math.min(n, stagger.maxItems) }) as React.CSSProperties;

  return (
    <section
      ref={ref}
      data-reveal={state}
      aria-labelledby={title ? titleId : undefined}
      className={cn("group/sec w-full py-16 sm:py-24", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(eyebrow || title || description) && (
          <div className={cn("mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center", reveal)} style={i(0)}>
            {eyebrow && <p className="text-sm font-medium text-primary">{eyebrow}</p>}
            {title && (
              <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && <p className="text-base text-pretty text-muted-foreground">{description}</p>}
          </div>
        )}

        <ul role="list" className={cn("grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3", cols[columns])}>
          {logos.map((l, n) => {
            const cls =
              "flex h-16 items-center justify-center rounded-[calc(var(--radius)-4px)] px-4 text-muted-foreground opacity-70 grayscale transition-[filter,opacity] duration-(--duration-base) ease-(--ease-standard) [&>[aria-hidden]>svg]:size-6 hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(hover:none)]:hover:opacity-70 [@media(hover:none)]:hover:grayscale";
            const inner = (
              <>
                <span className="sr-only">{l.name}</span>
                <span aria-hidden="true" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
                  {l.logo}
                </span>
              </>
            );
            return (
              <li key={l.name} className={reveal} style={i(n + 1)}>
                {l.href ? (
                  <a href={l.href} className={cls}>
                    {inner}
                  </a>
                ) : (
                  <div className={cls}>{inner}</div>
                )}
              </li>
            );
          })}
        </ul>

        <dl
          className={cn(
            "mt-12 grid divide-y divide-border overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground sm:divide-y-0 sm:divide-x",
            reveal,
          )}
          style={{ ...i(logos.length + 1), gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 12rem), 1fr))` }}
        >
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center gap-1 px-6 py-8 text-center">
              <dt className="text-sm text-muted-foreground">{s.label}</dt>
              <dd className="text-3xl font-semibold tracking-tight text-foreground">
                <Counter stat={s} duration={countDuration} locale={locale} reduced={reduced} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
