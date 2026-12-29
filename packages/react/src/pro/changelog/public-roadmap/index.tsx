"use client";

import * as React from "react";
import { motion, useAnimate, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface RoadmapItem {
  id: string;
  title: string;
  description?: React.ReactNode;
  /** Id of the column this item sits in. */
  status: string;
  tags?: string[];
  /** Votes before the visitor's own. */
  votes?: number;
  /** The visitor already voted. */
  voted?: boolean;
  /** Target or shipped date. A Date or ISO string is formatted with `locale`; any other text is shown as is. */
  date?: string | Date;
  href?: string;
}

export interface RoadmapColumn {
  id: string;
  label: string;
  description?: string;
  /** Show a vote button. @default true */
  votable?: boolean;
}

export interface RoadmapLabels {
  all: string;
  filter: string;
  empty: string;
  items: (count: number) => string;
  votes: (count: number, title: string) => string;
  voted: (title: string) => string;
  unvoted: (title: string) => string;
}

export interface PublicRoadmapProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  items: RoadmapItem[];
  /** Columns left to right. @default Planned, In progress, Shipped */
  columns?: RoadmapColumn[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Show tag filters when items have tags. @default true */
  filterable?: boolean;
  /** BCP 47 tag for dates. @default browser */
  locale?: string;
  labels?: Partial<RoadmapLabels>;
  /** Called after the visitor adds or removes a vote. */
  onVote?: (id: string, voted: boolean) => void;
  /** Heading element. Column headings use the next level. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

export const defaultRoadmapColumns: RoadmapColumn[] = [
  { id: "planned", label: "Planned" },
  { id: "in-progress", label: "In progress" },
  { id: "shipped", label: "Shipped", votable: false },
];

const defaultLabels: RoadmapLabels = {
  all: "All",
  filter: "Filter by topic",
  empty: "Nothing here yet.",
  items: (n) => (n === 1 ? "1 item" : `${n} items`),
  votes: (n, title) => `${n} ${n === 1 ? "vote" : "votes"} for ${title}`,
  voted: (title) => `Voted for ${title}`,
  unvoted: (title) => `Removed your vote for ${title}`,
};

const dots = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const arrow = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function Card({
  item, index, hydrated, locale, labels, votable, voted, count, onToggle,
}: {
  item: RoadmapItem; index: number; hydrated: boolean; locale?: string; labels: RoadmapLabels;
  votable: boolean; voted: boolean; count: number; onToggle: () => void;
}) {
  const ref = React.useRef<HTMLLIElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const [armed, setArmed] = React.useState(hydrated);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  const [scope, bump] = useAnimate<HTMLSpanElement>();

  const when = item.date instanceof Date || (item.date && !Number.isNaN(Date.parse(item.date))) ? new Date(item.date) : null;
  const dateText = when ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(when) : (item.date as string | undefined);
  const nf = new Intl.NumberFormat(locale, { notation: "compact" });
  const hasVotes = item.votes != null || voted;
  const titleId = `${React.useId()}-t`;

  const click = () => {
    onToggle();
    if (!reducedMotion && scope.current) bump(scope.current, { scale: [1, 1.2, 1] }, { duration: duration.base, ease: ease.standard });
  };

  return (
    <motion.li
      ref={ref}
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }}
    >
      <article aria-labelledby={titleId} className="flex flex-col gap-3 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-sm shadow-foreground/5">
        <h4 id={titleId} className="text-sm font-medium text-balance">
          {item.href ? (
            <a href={item.href} className={cn("rounded-sm underline-offset-2 hover:underline", focus)}>{item.title}</a>
          ) : (
            item.title
          )}
        </h4>
        {item.description && <div className="text-sm text-muted-foreground text-pretty">{item.description}</div>}
        {item.tags && item.tags.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {item.tags.map((t) => (
              <li key={t} className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{t}</li>
            ))}
          </ul>
        )}
        {(dateText || hasVotes) && (
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            {dateText ? <time dateTime={when?.toISOString()}>{dateText}</time> : <span />}
            {hasVotes &&
              (votable ? (
                <button
                  type="button"
                  aria-pressed={voted}
                  onClick={click}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-sm font-medium tabular-nums transition-colors duration-(--duration-fast)",
                    voted ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background text-foreground hover:bg-muted",
                    focus,
                  )}
                >
                  <svg {...arrow} className="size-3.5"><path d="M8 13V3m-4 4 4-4 4 4" /></svg>
                  <span ref={scope} aria-hidden="true" className="inline-block">{nf.format(count)}</span>
                  <span className="sr-only">{labels.votes(count, item.title)}</span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <svg {...arrow} className="size-3.5"><path d="M8 13V3m-4 4 4-4 4 4" /></svg>
                  <span aria-hidden="true">{nf.format(count)}</span>
                  <span className="sr-only">{labels.votes(count, item.title)}</span>
                </span>
              ))}
          </div>
        )}
      </article>
    </motion.li>
  );
}

/** Public roadmap: items in status columns, tag filters and one-click voting. Cards reveal as they scroll in. */
export function PublicRoadmap({
  items,
  columns = defaultRoadmapColumns,
  title,
  description,
  filterable = true,
  locale,
  labels: labelOverrides,
  onVote,
  as: Heading = "h2",
  className,
  ...props
}: PublicRoadmapProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides };
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);
  const [tag, setTag] = React.useState<string | null>(null);
  const [mine, setMine] = React.useState<Record<string, boolean>>(() => Object.fromEntries(items.filter((i) => i.voted).map((i) => [i.id, true])));
  const [note, setNote] = React.useState("");
  const Sub = `h${Math.min(Number(Heading[1]) + 1, 6)}` as "h3";

  const tags = React.useMemo(() => [...new Set(items.flatMap((i) => i.tags ?? []))], [items]);
  const base = (i: RoadmapItem) => (i.votes ?? 0) - (i.voted ? 1 : 0);
  const toggle = (item: RoadmapItem) => {
    const next = !mine[item.id];
    setMine((m) => ({ ...m, [item.id]: next }));
    setNote(next ? labels.voted(item.title) : labels.unvoted(item.title));
    onVote?.(item.id, next);
  };

  return (
    <section aria-labelledby={title ? `${uid}-title` : undefined} className={cn("mx-auto w-full max-w-6xl px-6 py-16", className)} {...props}>
      {(title || description) && (
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          {title && <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>}
          {description && <p className="max-w-2xl text-muted-foreground text-pretty">{description}</p>}
        </div>
      )}

      {filterable && tags.length > 0 && (
        <div role="group" aria-label={labels.filter} className="mb-8 flex flex-wrap justify-center gap-2">
          {[null, ...tags].map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={cn(
                "h-9 rounded-full border px-4 text-sm font-medium transition-colors duration-(--duration-fast)",
                tag === t ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
                focus,
              )}
            >
              {t ?? labels.all}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3" style={columns.length !== 3 ? { gridTemplateColumns: `repeat(${Math.min(columns.length, 4)}, minmax(0, 1fr))` } : undefined}>
        {columns.map((col, ci) => {
          const list = items.filter((i) => i.status === col.id && (!tag || i.tags?.includes(tag)));
          return (
            <section key={col.id} aria-labelledby={`${uid}-${col.id}`} className="flex min-w-0 flex-col gap-3 rounded-[var(--radius)] bg-muted/40 p-3">
              <header className="px-1 pt-1">
                <Sub id={`${uid}-${col.id}`} className="flex items-center gap-2 text-sm font-semibold">
                  <span aria-hidden="true" className={cn("size-2 rounded-full", dots[ci % dots.length])} />
                  {col.label}
                  <span aria-hidden="true" className="ms-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">{list.length}</span>
                  <span className="sr-only">{labels.items(list.length)}</span>
                </Sub>
                {col.description && <p className="mt-1 text-xs text-muted-foreground">{col.description}</p>}
              </header>
              {list.length === 0 ? (
                <p className="px-1 py-6 text-center text-sm text-muted-foreground">{labels.empty}</p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {list.map((item, i) => (
                    <Card
                      key={item.id}
                      item={item}
                      index={i}
                      hydrated={hydrated}
                      locale={locale}
                      labels={labels}
                      votable={col.votable !== false}
                      voted={!!mine[item.id]}
                      count={base(item) + (mine[item.id] ? 1 : 0)}
                      onToggle={() => toggle(item)}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <p role="status" className="sr-only">{note}</p>
    </section>
  );
}
