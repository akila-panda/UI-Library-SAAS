"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface SocialPostAuthor {
  name: string;
  /** Handle without the leading "@". */
  handle: string;
  /** Avatar image URL. Initials are shown when missing. */
  avatar?: string;
  /** Shows a verified mark. */
  verified?: boolean;
}

export interface SocialPost {
  id: string;
  author: SocialPostAuthor;
  /** Post text. */
  content: React.ReactNode;
  /** Network or channel name, shown as a label and used for filtering. */
  source?: string;
  /** Post date. A Date or ISO string is formatted with `locale`; any other string is shown as is. */
  date?: string | Date;
  /** Link to the original post. */
  href?: string;
  /** Picture under the text. */
  image?: { src: string; alt: string };
  /** Custom media (video, embed). Replaces `image`. */
  media?: React.ReactNode;
  likes?: number;
  replies?: number;
  shares?: number;
}

export interface SocialPostWallProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Posts to show. */
  posts: SocialPost[];
  /** Heading above the wall. */
  title?: React.ReactNode;
  /** Sentence under the heading. */
  description?: React.ReactNode;
  /** Most columns, used on wide screens. Fewer are used on small ones. @default 3 */
  columns?: 1 | 2 | 3 | 4;
  /** Show the source filter when there are two or more sources. @default true */
  filterable?: boolean;
  /** Label of the "no filter" button. @default "All" */
  allLabel?: string;
  /** Posts shown first. @default 9 */
  initialCount?: number;
  /** Posts added by "Show more". @default initialCount */
  step?: number;
  /** BCP 47 tag for dates and counts. @default browser */
  locale?: string;
  /** Screen-reader names for the counts. */
  metricLabels?: { likes: string; replies: string; shares: string };
  /** Heading element. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const colClass = {
  1: "columns-1",
  2: "columns-1 sm:columns-2",
  3: "columns-1 sm:columns-2 lg:columns-3",
  4: "columns-1 sm:columns-2 lg:columns-3 xl:columns-4",
} as const;

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const icons = {
  likes: <path d="M8 13.5S2.5 10.2 2.5 6.3A2.8 2.8 0 0 1 8 5.2a2.8 2.8 0 0 1 5.5 1.1C13.5 10.2 8 13.5 8 13.5z" />,
  replies: <path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z" />,
  shares: <path d="M3 8a4 4 0 0 1 4-4h5.5M10.5 1.75 12.75 4 10.5 6.25M13 8a4 4 0 0 1-4 4H3.5M5.5 14.25 3.25 12 5.5 9.75" />,
} as const;

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

function PostCard({
  post,
  id,
  delay,
  hydrated,
  locale,
  labels,
  focusMe,
}: {
  post: SocialPost;
  id: string;
  delay: number;
  hydrated: boolean;
  locale?: string;
  labels: { likes: string; replies: string; shares: string };
  focusMe: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const [armed, setArmed] = React.useState(hydrated);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };

  const when = post.date instanceof Date || (post.date && !Number.isNaN(Date.parse(post.date))) ? new Date(post.date) : null;
  const dateText = when ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(when) : (post.date as string | undefined);
  const nf = new Intl.NumberFormat(locale, { notation: "compact" });
  const metrics = (["likes", "replies", "shares"] as const).filter((k) => post[k] != null);
  const { author } = post;

  return (
    <motion.div
      ref={ref}
      className="mb-4 break-inside-avoid"
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(delay, stagger.maxItems) * stagger.base }}
    >
      <article
        id={id}
        tabIndex={focusMe ? -1 : undefined}
        aria-labelledby={`${id}-name`}
        className={cn(
          "flex flex-col gap-3 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-sm shadow-foreground/5 transition-[transform,border-color] duration-(--duration-fast) hover:-translate-y-0.5 hover:border-ring/40 motion-reduce:hover:translate-y-0",
          focusMe && "focus:outline-2 focus:outline-ring",
        )}
      >
        <header className="flex items-center gap-3">
          {author.avatar ? (
            <img src={author.avatar} alt="" loading="lazy" className="size-10 shrink-0 rounded-full object-cover" />
          ) : (
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-muted text-sm font-medium text-muted-foreground">
              {initials(author.name)}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1 text-sm font-medium">
              <span id={`${id}-name`} className="truncate">{author.name}</span>
              {author.verified && (
                <svg viewBox="0 0 16 16" {...stroke} strokeWidth={2} className="size-3.5 shrink-0 text-ring" role="img" aria-label="Verified account">
                  <circle cx="8" cy="8" r="6.5" />
                  <path d="m5.5 8.25 1.75 1.75 3.25-3.5" />
                </svg>
              )}
            </p>
            <p className="truncate text-xs text-muted-foreground">@{author.handle}</p>
          </div>
          {post.source && (
            <span className="shrink-0 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{post.source}</span>
          )}
        </header>

        <div className="text-sm leading-relaxed text-pretty">{post.content}</div>

        {post.media ?? (post.image && <img src={post.image.src} alt={post.image.alt} loading="lazy" className="w-full rounded-lg border border-border object-cover" />)}

        {(dateText || metrics.length > 0) && (
          <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
            {metrics.length > 0 && (
              <ul className="flex items-center gap-4">
                {metrics.map((k) => (
                  <li key={k} className="inline-flex items-center gap-1.5 tabular-nums">
                    <svg viewBox="0 0 16 16" {...stroke} className="size-3.5">{icons[k]}</svg>
                    <span aria-hidden="true">{nf.format(post[k]!)}</span>
                    <span className="sr-only">{nf.format(post[k]!)} {labels[k]}</span>
                  </li>
                ))}
              </ul>
            )}
            {dateText &&
              (post.href ? (
                <a href={post.href} target="_blank" rel="noopener noreferrer" className={cn("ms-auto rounded-sm underline-offset-2 hover:text-foreground hover:underline", focus)}>
                  <time dateTime={when?.toISOString()}>{dateText}</time>
                  <span className="sr-only"> (opens the original post in a new tab)</span>
                </a>
              ) : (
                <time dateTime={when?.toISOString()} className="ms-auto">{dateText}</time>
              ))}
          </footer>
        )}
      </article>
    </motion.div>
  );
}

/** Masonry wall of social-post cards with source filters and "Show more". Cards reveal as they scroll into view. */
export function SocialPostWall({
  posts,
  title,
  description,
  columns = 3,
  filterable = true,
  allLabel = "All",
  initialCount = 9,
  step,
  locale,
  metricLabels = { likes: "likes", replies: "replies", shares: "shares" },
  as: Heading = "h2",
  className,
  ...props
}: SocialPostWallProps) {
  const uid = React.useId();
  const [hydrated, setHydrated] = React.useState(false);
  const [active, setActive] = React.useState<string | null>(null);
  const [count, setCount] = React.useState(initialCount);
  const [batchStart, setBatchStart] = React.useState(0);
  const focusIndex = React.useRef<number | null>(null);
  React.useEffect(() => setHydrated(true), []);

  const sources = React.useMemo(() => [...new Set(posts.map((p) => p.source).filter(Boolean) as string[])], [posts]);
  const filtered = active ? posts.filter((p) => p.source === active) : posts;
  const visible = filtered.slice(0, count);
  const more = filtered.length > visible.length;

  React.useEffect(() => {
    if (focusIndex.current == null) return;
    const post = visible[focusIndex.current];
    focusIndex.current = null;
    if (post) document.getElementById(`${uid}-${post.id}`)?.focus();
  });

  const pick = (s: string | null) => {
    setActive(s);
    setCount(initialCount);
    setBatchStart(0);
  };
  const showMore = () => {
    focusIndex.current = visible.length;
    setBatchStart(visible.length);
    setCount(visible.length + (step ?? initialCount));
  };

  const chip = (selected: boolean) =>
    cn(
      "h-9 rounded-full border px-4 text-sm font-medium transition-colors duration-(--duration-instant)",
      selected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground",
      focus,
    );

  return (
    <section aria-labelledby={title ? `${uid}-title` : undefined} className={cn("mx-auto w-full max-w-6xl px-6 py-16", className)} {...props}>
      {(title || description) && (
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          {title && <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>}
          {description && <p className="max-w-2xl text-pretty text-muted-foreground md:text-lg">{description}</p>}
        </div>
      )}

      {filterable && sources.length > 1 && (
        <div role="group" aria-label="Filter posts by source" className="mb-8 flex flex-wrap justify-center gap-2">
          <button type="button" aria-pressed={active === null} onClick={() => pick(null)} className={chip(active === null)}>{allLabel}</button>
          {sources.map((s) => (
            <button key={s} type="button" aria-pressed={active === s} onClick={() => pick(s)} className={chip(active === s)}>{s}</button>
          ))}
        </div>
      )}

      <div key={active ?? "__all"} className={cn("gap-4", colClass[columns])}>
        {visible.map((p, i) => (
          <PostCard
            key={p.id}
            id={`${uid}-${p.id}`}
            post={p}
            delay={Math.max(0, i - batchStart)}
            hydrated={hydrated}
            locale={locale}
            labels={metricLabels}
            focusMe={focusIndex.current === i}
          />
        ))}
      </div>

      <p role="status" className="mt-6 text-center text-sm text-muted-foreground tabular-nums">
        {visible.length} / {filtered.length}
        <span className="sr-only"> posts shown</span>
      </p>
      {more && (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={showMore} className={cn("h-10 rounded-lg border border-input bg-background px-5 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted", focus)}>
            Show more posts
          </button>
        </div>
      )}
    </section>
  );
}
