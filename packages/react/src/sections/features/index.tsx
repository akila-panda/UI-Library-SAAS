"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";

export interface Feature {
  /** Stable key. Defaults to the index. */
  id?: string;
  /** Feature name. */
  title: string;
  /** One or two sentences. */
  description: string;
  /** Icon, e.g. an inline SVG. Decorative. */
  icon?: React.ReactNode;
  /** Makes the whole card a link. */
  href?: string;
  /** Link text. */
  cta?: string;
  /** Bento: columns to span on larger screens. */
  colSpan?: 1 | 2 | 3;
  /** Bento: rows to span on desktop. */
  rowSpan?: 1 | 2;
  /** Bento: decorative background, e.g. an illustration. Scales slightly on hover. */
  visual?: React.ReactNode;
}

export interface FeaturesProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Layout. */
  variant?: "bento" | "icon-grid";
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** The features. */
  features: Feature[];
  /** Icon grid: columns on large screens. */
  columns?: 2 | 3 | 4;
}

/** Reveal on scroll with tokens only: stays visible without JS, fades only under reduced motion (tokens zero the distance). */
const reveal =
  "group-data-[reveal=armed]/sec:translate-y-(--distance-reveal) group-data-[reveal=armed]/sec:opacity-0 " +
  "group-data-[reveal=seen]/sec:transition-[opacity,translate] group-data-[reveal=seen]/sec:duration-(--duration-slow) " +
  "group-data-[reveal=seen]/sec:ease-(--ease-enter) group-data-[reveal=seen]/sec:[transition-delay:calc(var(--stagger-base)*var(--i,0))]";

const colSpan = { 1: "", 2: "sm:col-span-2", 3: "sm:col-span-2 lg:col-span-3" } as const;
const rowSpan = { 1: "", 2: "lg:row-span-2" } as const;
const cols = { 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" } as const;

function Arrow() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 transition-transform duration-(--duration-base) ease-(--ease-standard) group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
    >
      <path d="M4 10h12m-5-5 5 5-5 5" />
    </svg>
  );
}

function FeatureCard({ f, variant }: { f: Feature; variant: "bento" | "icon-grid" }) {
  const titleId = React.useId();
  const descId = React.useId();
  const bento = variant === "bento";
  const className = cn(
    "group relative flex h-full flex-col gap-3 overflow-hidden rounded-[var(--radius)] p-6 text-start text-card-foreground no-underline",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
    bento
      ? "justify-end border border-border bg-card transition-[translate,border-color] duration-(--duration-base) ease-(--ease-standard) motion-reduce:transition-none hover:-translate-y-0.5 hover:border-primary/40 motion-reduce:hover:translate-y-0"
      : "border border-transparent transition-colors duration-(--duration-base) ease-(--ease-standard) hover:border-border hover:bg-card",
  );
  const inner = (
    <>
      {bento && f.visual && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-standard) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
            {f.visual}
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-card via-card/70 to-transparent" />
        </>
      )}
      <div className={cn("relative flex flex-col gap-3", bento && "mt-auto")}>
        {f.icon && (
          <span
            aria-hidden="true"
            className="inline-flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary [&>svg]:size-5"
          >
            {f.icon}
          </span>
        )}
        <h3 id={titleId} className="text-lg font-medium text-foreground">
          {f.title}
        </h3>
        <p id={descId} className="text-sm text-pretty text-muted-foreground">
          {f.description}
        </p>
        {f.href && (
          <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary">
            {f.cta ?? "Learn more"}
            <Arrow />
          </span>
        )}
      </div>
    </>
  );
  return f.href ? (
    <a href={f.href} aria-labelledby={titleId} aria-describedby={descId} className={className}>
      {inner}
    </a>
  ) : (
    <div className={className}>{inner}</div>
  );
}

export function Features({
  variant = "bento",
  title,
  description,
  features,
  columns = 3,
  className,
  ...props
}: FeaturesProps) {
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
  const bento = variant === "bento";

  return (
    <section
      ref={ref}
      data-reveal={state}
      aria-labelledby={title ? titleId : undefined}
      className={cn("group/sec w-full py-16 sm:py-24", className)}
      {...props}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {(title || description) && (
          <div className={cn("mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center", reveal)} style={i(0)}>
            {title && (
              <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && <p className="text-base text-pretty text-muted-foreground">{description}</p>}
          </div>
        )}
        <ul
          role="list"
          className={cn(
            "grid gap-4",
            bento ? "auto-rows-[minmax(14rem,auto)] grid-flow-dense sm:grid-cols-2 lg:grid-cols-3" : cn("gap-y-6", cols[columns]),
          )}
        >
          {features.map((f, n) => (
            <li
              key={f.id ?? n}
              className={cn(reveal, bento && cn(colSpan[f.colSpan ?? 1], rowSpan[f.rowSpan ?? 1]))}
              style={i(n + 1)}
            >
              <FeatureCard f={f} variant={variant} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
