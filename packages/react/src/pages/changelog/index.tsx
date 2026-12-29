"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export type ChangeType = "feature" | "improvement" | "fix" | "breaking";

export interface ChangelogChange { type: ChangeType; text: React.ReactNode }

export interface ChangelogEntry {
  id: string;
  /** Shown as a badge, e.g. `"2.4.0"`. A leading `v` is added. */
  version: string;
  date: Date | string;
  title: string;
  summary?: React.ReactNode;
  changes: ChangelogChange[];
}

export interface ChangelogProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** `timeline`: rail with dots, date on the side. `cards`: stacked cards. @default "timeline" */
  variant?: "timeline" | "cards";
  entries: ChangelogEntry[];
  /** Show type filter chips. @default true */
  filterable?: boolean;
  /** Badge on the newest entry. Set to `null` to hide. @default "Latest" */
  latestLabel?: string | null;
  /** BCP 47 tag for dates. Defaults to the browser locale. */
  locale?: string;
  /** Label for the "all" filter chip. @default "All" */
  allLabel?: string;
}

const typeMeta: Record<ChangeType, { label: string; chip: string }> = {
  feature: { label: "New", chip: "bg-primary/15 text-primary" },
  improvement: { label: "Improved", chip: "bg-chart-2/15 text-foreground" },
  fix: { label: "Fixed", chip: "bg-chart-3/15 text-foreground" },
  breaking: { label: "Breaking", chip: "bg-destructive/15 text-destructive" },
};
const order: ChangeType[] = ["feature", "improvement", "fix", "breaking"];
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Entry({ e, i, variant, latest, locale, filter }: { e: ChangelogEntry; i: number; variant: "timeline" | "cards"; latest: string | null; locale?: string; filter: ChangeType | "all" }) {
  const reduce = useReducedMotion();
  const date = new Date(e.date);
  const changes = filter === "all" ? e.changes : e.changes.filter((c) => c.type === filter);
  const dateEl = (
    <time dateTime={date.toISOString().slice(0, 10)} className="text-sm tabular-nums text-muted-foreground">
      {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date)}
    </time>
  );
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <a href={`#v-${e.version}`} className={cn("rounded-md bg-muted px-2 py-0.5 text-xs font-semibold tabular-nums hover:bg-muted/70", ring)}>v{e.version}</a>
        {latest && i === 0 && <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{latest}</span>}
        {variant === "cards" && <span className="ms-auto">{dateEl}</span>}
      </div>
      <h3 className="mt-2 text-lg font-semibold tracking-tight">{e.title}</h3>
      {e.summary && <p className="mt-1 text-sm text-muted-foreground">{e.summary}</p>}
      <ul className="mt-4 flex flex-col gap-2">
        {changes.map((c, ci) => (
          <li key={ci} className="flex items-start gap-3 text-sm">
            <span className={cn("mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[0.6875rem] font-medium", typeMeta[c.type].chip)}>{typeMeta[c.type].label}</span>
            <span className="min-w-0">{c.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
  return (
    <motion.li id={`v-${e.version}`} layout={!reduce}
      className={cn("scroll-mt-24", variant === "timeline" ? "relative grid gap-2 pb-10 ps-6 last:pb-0 sm:grid-cols-[9rem_1fr] sm:gap-8 sm:ps-0" : "")}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
      transition={reduce ? reducedTransition : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
      {variant === "timeline" ? (
        <>
          <span className="absolute start-0 top-1.5 size-2.5 rounded-full bg-primary ring-4 ring-background sm:start-[9rem] sm:ms-[calc(1rem-0.3125rem)]" aria-hidden="true" />
          <div className="sm:text-end sm:pt-0.5">{dateEl}</div>
          <div className="min-w-0 sm:ps-8">{body}</div>
        </>
      ) : (
        <article className="rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground transition-shadow duration-(--duration-base) [@media(hover:hover)]:hover:shadow-lg [@media(hover:hover)]:hover:shadow-foreground/5">{body}</article>
      )}
    </motion.li>
  );
}

export function Changelog({ variant = "timeline", entries, filterable = true, latestLabel = "Latest", locale, allLabel = "All", className, ...props }: ChangelogProps) {
  const [filter, setFilter] = React.useState<ChangeType | "all">("all");
  const present = order.filter((t) => entries.some((e) => e.changes.some((c) => c.type === t)));
  const shown = entries.filter((e) => filter === "all" || e.changes.some((c) => c.type === filter));
  const chip = (active: boolean) =>
    cn("rounded-full border px-3 py-1 text-sm font-medium transition-colors duration-(--duration-instant)", ring, active ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground");
  return (
    <div className={cn("w-full", className)} {...props}>
      {filterable && present.length > 1 && (
        <div role="group" aria-label="Filter changes" className="mb-8 flex flex-wrap gap-2">
          <button type="button" aria-pressed={filter === "all"} className={chip(filter === "all")} onClick={() => setFilter("all")}>{allLabel}</button>
          {present.map((t) => <button key={t} type="button" aria-pressed={filter === t} className={chip(filter === t)} onClick={() => setFilter(t)}>{typeMeta[t].label}</button>)}
        </div>
      )}
      <div className="relative">
        {variant === "timeline" && <span className="absolute inset-y-0 start-[0.3125rem] w-px bg-border sm:start-[calc(9rem+1rem)]" aria-hidden="true" />}
        <ol className={cn(variant === "cards" && "flex flex-col gap-4")} aria-live="polite">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((e, i) => <Entry key={e.id} e={e} i={i} variant={variant} latest={latestLabel} locale={locale} filter={filter} />)}
          </AnimatePresence>
        </ol>
      </div>
      {shown.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">No releases match this filter.</p>}
    </div>
  );
}
