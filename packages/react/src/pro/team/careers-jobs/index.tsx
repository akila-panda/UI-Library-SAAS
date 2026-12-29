"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  /** For example "Full-time". */
  type?: string;
  remote?: boolean;
  /** Link to the job post or application. */
  href: string;
}

export interface CareersLabels {
  search: string;
  searchPlaceholder: string;
  all: string;
  filter: string;
  results: (shown: number, total: number) => string;
  empty: string;
  remote: string;
}

export interface CareersJobsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  jobs: Job[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<CareersLabels>;
  /** Heading element. Department headings use the next level. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const defaultLabels: CareersLabels = {
  search: "Search roles",
  searchPlaceholder: "Search by title or place",
  all: "All teams",
  filter: "Filter by team",
  results: (shown, total) => `${shown} of ${total} roles`,
  empty: "No roles match. Try a different search.",
  remote: "Remote",
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Row({ job, index, hydrated, labels }: { job: Job; index: number; hydrated: boolean; labels: CareersLabels }) {
  const ref = React.useRef<HTMLLIElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [armed, setArmed] = React.useState(hydrated);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  return (
    <motion.li
      ref={ref}
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }}
    >
      <a
        href={job.href}
        className={cn("group flex items-center justify-between gap-4 rounded-[var(--radius)] border border-border bg-card px-4 py-4 text-card-foreground transition-colors duration-(--duration-fast) hover:border-ring/40 hover:bg-muted/50", focus)}
      >
        <span className="min-w-0">
          <span className="block font-medium text-balance">{job.title}</span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span>{job.location}</span>
            {job.type && <span>{job.type}</span>}
            {job.remote && <span className="rounded-full border border-border px-2 py-0.5 text-xs">{labels.remote}</span>}
          </span>
        </span>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 rtl:rotate-180 rtl:group-hover:-translate-x-0.5">
          <path d="M3 8h10m-4-4 4 4-4 4" />
        </svg>
      </a>
    </motion.li>
  );
}

/** Open roles grouped by team, with search and team filters. Rows reveal as they scroll in. */
export function CareersJobs({ jobs, title, description, labels: labelOverrides, as: Heading = "h2", className, ...props }: CareersJobsProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides };
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);
  const [query, setQuery] = React.useState("");
  const [team, setTeam] = React.useState<string | null>(null);
  const Sub = `h${Math.min(Number(Heading[1]) + 1, 6)}` as "h3";

  const teams = React.useMemo(() => [...new Set(jobs.map((j) => j.department))], [jobs]);
  const q = query.trim().toLowerCase();
  const shown = jobs.filter((j) => (!team || j.department === team) && (!q || `${j.title} ${j.department} ${j.location}`.toLowerCase().includes(q)));
  const groups = teams.map((t) => ({ team: t, jobs: shown.filter((j) => j.department === t) })).filter((g) => g.jobs.length > 0);

  return (
    <section aria-labelledby={title ? `${uid}-title` : undefined} className={cn("mx-auto w-full max-w-3xl px-6 py-16", className)} {...props}>
      {(title || description) && (
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          {title && <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>}
          {description && <p className="max-w-2xl text-muted-foreground text-pretty">{description}</p>}
        </div>
      )}

      <div className="mb-8 flex flex-col gap-4">
        <div>
          <label htmlFor={`${uid}-q`} className="sr-only">{labels.search}</label>
          <input
            id={`${uid}-q`}
            type="search"
            value={query}
            placeholder={labels.searchPlaceholder}
            onChange={(e) => setQuery(e.target.value)}
            className={cn("h-11 w-full rounded-md border border-input bg-background px-4 text-sm placeholder:text-muted-foreground", focus)}
          />
        </div>
        {teams.length > 1 && (
          <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2">
            {[null, ...teams].map((t) => (
              <button
                key={t ?? "all"}
                type="button"
                aria-pressed={team === t}
                onClick={() => setTeam(t)}
                className={cn(
                  "h-9 rounded-full border px-4 text-sm font-medium transition-colors duration-(--duration-fast)",
                  team === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                  focus,
                )}
              >
                {t ?? labels.all}
              </button>
            ))}
          </div>
        )}
        <p role="status" className="text-sm text-muted-foreground tabular-nums">{labels.results(shown.length, jobs.length)}</p>
      </div>

      {groups.length === 0 ? (
        <p className="rounded-[var(--radius)] border border-dashed border-border px-4 py-10 text-center text-muted-foreground">{labels.empty}</p>
      ) : (
        <div className="flex flex-col gap-10">
          {groups.map((g) => (
            <section key={g.team} aria-labelledby={`${uid}-${g.team}`}>
              <Sub id={`${uid}-${g.team}`} className="mb-3 flex items-baseline gap-2 text-sm font-semibold">
                {g.team}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">{g.jobs.length}</span>
              </Sub>
              <ul className="flex flex-col gap-3">
                {g.jobs.map((j, i) => (
                  <Row key={j.id} job={j} index={i} hydrated={hydrated} labels={labels} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </section>
  );
}
