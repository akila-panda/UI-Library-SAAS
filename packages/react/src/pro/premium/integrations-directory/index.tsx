"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface Integration {
  id: string;
  name: string;
  description: string;
  category: string;
  /** Logo or icon. Decorative. Falls back to the first letter of the name. */
  icon?: React.ReactNode;
  /** "Learn more" link. */
  href?: string;
  /** Pill next to the name, e.g. "New". */
  badge?: React.ReactNode;
}

export interface IntegrationsLabels {
  searchLabel: string;
  searchPlaceholder: string;
  filterLabel: string;
  all: string;
  /** `{count}` is replaced with the number. */
  results: string;
  resultsOne: string;
  connect: string;
  disconnect: string;
  connected: string;
  learnMore: string;
  emptyTitle: string;
  emptyHint: string;
  clear: string;
}

const defaultLabels: IntegrationsLabels = {
  searchLabel: "Search integrations",
  searchPlaceholder: "Search integrations",
  filterLabel: "Filter by category",
  all: "All",
  results: "{count} integrations",
  resultsOne: "1 integration",
  connect: "Connect",
  disconnect: "Disconnect",
  connected: "Connected",
  learnMore: "Learn more",
  emptyTitle: "No integrations found",
  emptyHint: "Try a different search or category.",
  clear: "Clear filters",
};

export interface IntegrationsDirectoryProps extends Omit<React.ComponentProps<"section">, "title" | "defaultValue"> {
  integrations: Integration[];
  /** Category order. Defaults to the order categories first appear in `integrations`. */
  categories?: string[];
  connectedIds?: string[];
  defaultConnectedIds?: string[];
  /** Called when a connect or disconnect button is used. Omit to hide the buttons. */
  onConnectedChange?: (ids: string[], change: { id: string; connected: boolean }) => void;
  defaultQuery?: string;
  /** Initially selected category. @default all */
  defaultCategory?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<IntegrationsLabels>;
}

export function IntegrationsDirectory({
  integrations,
  categories,
  connectedIds,
  defaultConnectedIds = [],
  onConnectedChange,
  defaultQuery = "",
  defaultCategory,
  title,
  description,
  labels: labelsProp,
  className,
  ...props
}: IntegrationsDirectoryProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const uid = React.useId();
  const reducedMotion = useReducedMotion();
  const searchRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState(defaultQuery);
  const [category, setCategory] = React.useState<string | null>(defaultCategory ?? null);
  const [inner, setInner] = React.useState(defaultConnectedIds);
  const connected = connectedIds ?? inner;
  const cats = React.useMemo(
    () => categories ?? Array.from(new Set(integrations.map((i) => i.category))),
    [categories, integrations],
  );

  const shown = React.useMemo(() => {
    const q = query.trim().toLocaleLowerCase();
    return integrations.filter(
      (i) =>
        (!category || i.category === category) &&
        (!q || i.name.toLocaleLowerCase().includes(q) || i.description.toLocaleLowerCase().includes(q)),
    );
  }, [integrations, query, category]);

  const toggle = (id: string) => {
    const on = !connected.includes(id);
    const next = on ? [...connected, id] : connected.filter((x) => x !== id);
    if (connectedIds === undefined) setInner(next);
    onConnectedChange?.(next, { id, connected: on });
  };

  const clear = () => {
    setQuery("");
    setCategory(null);
    searchRef.current?.focus();
  };

  const count = shown.length === 1 ? labels.resultsOne : labels.results.replace("{count}", String(shown.length));
  const headingId = `${uid}-title`;
  const chip = (active: boolean) =>
    cn(
      "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
      active
        ? "border-transparent bg-primary text-primary-foreground"
        : "border-border bg-background text-muted-foreground hover:text-foreground",
    );

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-6xl px-6 py-16 text-foreground md:py-24", className)}
      {...props}
    >
      {(title || description) && (
        <header className="mb-10 max-w-2xl text-start">
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>}
        </header>
      )}

      <div className="mb-6 flex flex-col gap-4">
        <div className="relative max-w-sm">
          <label htmlFor={`${uid}-search`} className="sr-only">
            {labels.searchLabel}
          </label>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={searchRef}
            id={`${uid}-search`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.searchPlaceholder}
            autoComplete="off"
            className="h-10 w-full rounded-[calc(var(--radius)-2px)] border border-input bg-background ps-9 pe-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
        </div>
        <div role="group" aria-label={labels.filterLabel} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={chip(category === null)}>
            {labels.all}
          </button>
          {cats.map((c) => (
            <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={chip(category === c)}>
              {c}
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
          {count}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius)] border border-dashed border-border px-6 py-16 text-center">
          <p className="text-base font-medium">{labels.emptyTitle}</p>
          <p className="text-sm text-muted-foreground">{labels.emptyHint}</p>
          <button
            type="button"
            onClick={clear}
            className="mt-1 h-9 rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {labels.clear}
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial>
            {shown.map((item, i) => {
              const on = connected.includes(item.id);
              return (
                <motion.li
                  key={item.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={
                    reducedMotion
                      ? { ...reducedTransition }
                      : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }
                  }
                  className="flex"
                >
                  <article className="flex w-full flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-5 text-start text-card-foreground shadow-xs">
                    <div className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-[calc(var(--radius)-2px)] border border-border bg-muted text-lg font-semibold text-foreground"
                      >
                        {item.icon ?? item.name.charAt(0)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="text-base font-semibold">{item.name}</h3>
                          {item.badge && (
                            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{item.badge}</span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{item.category}</p>
                      </div>
                      {on && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3 text-primary">
                            <path d="m5 12.5 4.5 4.5L19 7.5" />
                          </svg>
                          {labels.connected}
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-3 flex-1 text-sm text-muted-foreground">{item.description}</p>
                    <div className="flex items-center justify-between gap-3">
                      {onConnectedChange ? (
                        <button
                          type="button"
                          aria-label={`${on ? labels.disconnect : labels.connect} ${item.name}`}
                          onClick={() => toggle(item.id)}
                          className={cn(
                            "h-9 rounded-[calc(var(--radius)-2px)] px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                            on
                              ? "border border-border bg-background hover:bg-accent"
                              : "bg-primary text-primary-foreground hover:bg-primary/90",
                          )}
                        >
                          {on ? labels.disconnect : labels.connect}
                        </button>
                      ) : (
                        <span />
                      )}
                      {item.href && (
                        <a
                          href={item.href}
                          aria-label={`${labels.learnMore}: ${item.name}`}
                          className="rounded-sm text-sm font-medium text-ring underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {labels.learnMore}
                        </a>
                      )}
                    </div>
                  </article>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
