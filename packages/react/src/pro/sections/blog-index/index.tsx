"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── public types ───────────────────────── */

export interface BlogPost {
  id: string;
  title: string;
  excerpt?: string;
  href: string;
  date: Date | string | number;
  category?: string;
  author?: { name: string; avatar?: string };
  /** e.g. "6 min read". */
  readTime?: string;
  image?: { src: string; alt: string } | React.ReactNode;
  featured?: boolean;
}

export interface BlogIndexLabels {
  filter: string;
  all: string;
  loadMore: string;
  count: (shown: number, total: number) => string;
  empty: string;
  featured: string;
}
export const defaultBlogIndexLabels: BlogIndexLabels = {
  filter: "Filter by category",
  all: "All",
  loadMore: "Load more",
  count: (shown, total) => `Showing ${shown} of ${total} posts`,
  empty: "No posts in this category yet.",
  featured: "Featured",
};

export interface BlogLinkProps {
  href: string;
  className: string;
  children: React.ReactNode;
}

export interface BlogIndexProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  posts: BlogPost[];
  /** Filter options. Derived from the posts when omitted. */
  categories?: string[];
  /** Posts shown before "Load more". @default 6 */
  pageSize?: number;
  locale?: string;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Render links with your framework's Link component. */
  renderLink?: (props: BlogLinkProps) => React.ReactNode;
  labels?: Partial<BlogIndexLabels>;
  /** Heading level of the title; post titles sit one level below. @default 2 */
  headingLevel?: 2 | 3 | 4 | 5;
}

/* ───────────────────────── pieces ───────────────────────── */

const defaultLink = ({ href, className, children }: BlogLinkProps) => (
  <a href={href} className={className}>
    {children}
  </a>
);

const isImage = (i: BlogPost["image"]): i is { src: string; alt: string } =>
  !!i && typeof i === "object" && "src" in (i as object) && "alt" in (i as object);

/** Appears with a CSS animation, so the post is visible before hydration and without JS. */
const enter =
  "animate-in fade-in fill-mode-backwards duration-(--duration-base) ease-(--ease-enter) [--tw-enter-translate-y:var(--distance-reveal)] motion-reduce:animate-none";
const stagger = (n: number): React.CSSProperties => ({ animationDelay: `calc(var(--stagger-base) * ${Math.min(n, 8)})` });

function Cover({ image, featured }: { image: BlogPost["image"]; featured?: boolean }) {
  return (
    <div className={cn("overflow-hidden rounded-lg bg-muted", featured ? "aspect-[16/10]" : "aspect-[16/9]")}>
      {isImage(image) ? (
        // eslint-disable-next-line @next/next/no-img-element -- framework-agnostic block
        <img src={image.src} alt={image.alt} loading="lazy" className="size-full object-cover" />
      ) : image ? (
        image
      ) : (
        <div aria-hidden="true" className="size-full bg-linear-to-br from-primary/15 via-muted to-muted" />
      )}
    </div>
  );
}

/* ───────────────────────── component ───────────────────────── */

export function BlogIndex({
  posts,
  categories,
  pageSize = 6,
  locale,
  eyebrow,
  title,
  description,
  renderLink = defaultLink,
  labels: labelOverrides,
  headingLevel = 2,
  className,
  ...props
}: BlogIndexProps) {
  const labels = { ...defaultBlogIndexLabels, ...labelOverrides };
  const Heading = `h${headingLevel}` as "h2";
  const Item = `h${Math.min(headingLevel + 1, 6)}` as "h3";
  const id = React.useId();
  const cats = React.useMemo(() => categories ?? Array.from(new Set(posts.map((p) => p.category).filter((c): c is string => !!c))), [categories, posts]);
  const [active, setActive] = React.useState<string | null>(null);
  const [visible, setVisible] = React.useState(pageSize);
  const dateFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }), [locale]);
  const valid = (d: BlogPost["date"]) => !Number.isNaN(new Date(d).getTime());
  const isoDate = (d: BlogPost["date"]) => (valid(d) ? new Date(d).toISOString() : undefined);
  const dateText = (d: BlogPost["date"]) => (valid(d) ? dateFmt.format(new Date(d)) : "");
  const listRef = React.useRef<HTMLUListElement>(null);
  const focusFrom = React.useRef<number | null>(null);

  const matching = posts.filter((p) => active === null || p.category === active);
  const featured = matching.find((p) => p.featured);
  const rest = matching.filter((p) => p !== featured);
  const shown = rest.slice(0, visible);
  const total = matching.length;
  const count = shown.length + (featured ? 1 : 0);

  // After "Load more", move focus to the first post that just appeared.
  React.useEffect(() => {
    if (focusFrom.current === null) return;
    const links = listRef.current?.querySelectorAll<HTMLAnchorElement>("article a");
    links?.[focusFrom.current]?.focus();
    focusFrom.current = null;
  }, [visible]);

  const card = (p: BlogPost, i: number, isFeatured = false) => {
    const link = renderLink({
      href: p.href,
      className: "rounded-sm outline-none after:absolute after:inset-0 after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring after:rounded-xl",
      children: <>{p.title}</>,
    });
    const titleEl = (
      <Item className={cn("font-semibold tracking-tight text-balance", isFeatured ? "text-2xl sm:text-3xl" : "text-lg")}>{link}</Item>
    );
    return (
      <article
        key={p.id}
        data-slot="blog-post"
        data-featured={isFeatured ? "" : undefined}
        style={stagger(i)}
        className={cn(
          "group relative flex w-full gap-4 rounded-xl text-card-foreground transition-colors duration-(--duration-fast)",
          isFeatured ? "flex-col md:grid md:grid-cols-2 md:items-center md:gap-8" : "flex-col",
          enter,
        )}
      >
        <Cover image={p.image} featured={isFeatured} />
        <div className="flex flex-col gap-2">
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {isFeatured ? <span className="font-medium text-primary">{labels.featured}</span> : null}
            {p.category ? <span className="font-medium text-foreground">{p.category}</span> : null}
            <time dateTime={isoDate(p.date)}>{dateText(p.date)}</time>
            {p.readTime ? <span>· {p.readTime}</span> : null}
          </p>
          {titleEl}
          {p.excerpt ? <p className={cn("text-muted-foreground text-pretty", isFeatured ? "text-base" : "line-clamp-3 text-sm")}>{p.excerpt}</p> : null}
          {p.author ? (
            <p className="mt-1 flex items-center gap-2 text-sm">
              {p.author.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.author.avatar} alt="" className="size-6 rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-muted text-xs font-medium">
                  {p.author.name.slice(0, 1)}
                </span>
              )}
              <span>{p.author.name}</span>
            </p>
          ) : null}
        </div>
      </article>
    );
  };

  return (
    <section
      data-slot="blog-index"
      aria-labelledby={title ? `${id}-title` : undefined}
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-16 sm:px-6", className)}
      {...props}
    >
      {title || description || eyebrow ? (
        <header className="flex max-w-2xl flex-col gap-3">
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          {title ? (
            <Heading id={`${id}-title`} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {title}
            </Heading>
          ) : null}
          {description ? <p className="text-muted-foreground text-pretty">{description}</p> : null}
        </header>
      ) : null}

      {cats.length > 0 ? (
        <div role="group" aria-label={labels.filter} data-slot="blog-filter" className="flex flex-wrap gap-2">
          {[null, ...cats].map((c) => (
            <button
              key={c ?? "__all"}
              type="button"
              aria-pressed={active === c}
              onClick={() => {
                setActive(c);
                setVisible(pageSize);
              }}
              className="h-8 rounded-full border border-border px-3 text-sm transition-colors duration-(--duration-fast) hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {c ?? labels.all}
            </button>
          ))}
        </div>
      ) : null}

      <p role="status" className="sr-only">
        {labels.count(count, total)}
      </p>

      {total === 0 ? (
        <p className="py-12 text-center text-muted-foreground">{labels.empty}</p>
      ) : (
        <div className="flex flex-col gap-10">
          {featured ? card(featured, 0, true) : null}
          <ul ref={listRef} data-slot="blog-list" className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <li key={p.id} className="flex">
                {card(p, i + 1)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {rest.length > visible ? (
        <div className="flex justify-center">
          <button
            type="button"
            data-slot="blog-more"
            onClick={() => {
              focusFrom.current = shown.length;
              setVisible((v) => v + pageSize);
            }}
            className="inline-flex h-10 items-center rounded-lg border border-border px-5 text-sm font-medium transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {labels.loadMore}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export default BlogIndex;
