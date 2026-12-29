"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface BlogAuthor {
  name: string;
  role?: string;
  bio?: React.ReactNode;
  avatar?: { src: string; alt?: string };
}

export interface BlogTocItem {
  id: string;
  title: string;
  level?: 2 | 3;
}

export interface RelatedPost {
  title: string;
  href: string;
  excerpt?: string;
  category?: string;
  date?: Date | string | number;
}

export interface BlogPostLabels {
  onThisPage: string;
  /** `{count}` is replaced with the number of minutes. */
  minRead: string;
  by: string;
  copyLink: string;
  linkCopied: string;
  copyFailed: string;
  tags: string;
  aboutAuthor: string;
  related: string;
}

const defaultLabels: BlogPostLabels = {
  onThisPage: "On this page",
  minRead: "{count} min read",
  by: "By",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  copyFailed: "Couldn't copy the link",
  tags: "Tags",
  aboutAuthor: "About the author",
  related: "Keep reading",
};

export interface BlogPostProps extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode;
  excerpt?: React.ReactNode;
  category?: string;
  date: Date | string | number;
  /** Reading time. Measured from the body after mount when omitted. */
  readingMinutes?: number;
  author: BlogAuthor;
  cover?: { src: string; alt: string; width?: number; height?: number };
  /** Custom cover instead of an image. Hidden from assistive tech. */
  coverVisual?: React.ReactNode;
  coverCaption?: React.ReactNode;
  /** The article body: plain headings, paragraphs, lists, quotes, code and images. */
  children: React.ReactNode;
  /** Table of contents. Built from the body's h2 and h3 when omitted; `false` hides it. */
  toc?: BlogTocItem[] | false;
  tags?: string[];
  /** URL the copy-link button copies. @default the current page URL */
  shareUrl?: string;
  related?: RelatedPost[];
  locale?: string;
  labels?: Partial<BlogPostLabels>;
}

const prose = [
  "text-base leading-7 text-foreground/90",
  "[&>*+*]:mt-5",
  "[&_h2]:mt-12 [&_h2]:scroll-mt-24 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_h2]:text-foreground",
  "[&_h3]:mt-8 [&_h3]:scroll-mt-24 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-foreground",
  "[&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
  "[&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_li+li]:mt-2",
  "[&_blockquote]:border-s-4 [&_blockquote]:border-primary/40 [&_blockquote]:ps-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground",
  "[&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-border [&_pre]:bg-muted [&_pre]:p-4 [&_pre]:text-sm",
  "[&_code]:font-mono [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-muted [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:text-[0.9em]",
  "[&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-lg [&_hr]:my-10 [&_hr]:border-border",
].join(" ");

const slug = (s: string) =>
  s
    .toLocaleLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

export function BlogPost({
  title,
  excerpt,
  category,
  date,
  readingMinutes,
  author,
  cover,
  coverVisual,
  coverCaption,
  children,
  toc,
  tags,
  shareUrl,
  related,
  locale,
  labels: labelsProp,
  className,
  ...props
}: BlogPostProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const articleRef = React.useRef<HTMLElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [auto, setAuto] = React.useState<BlogTocItem[]>([]);
  const [minutes, setMinutes] = React.useState<number | undefined>(readingMinutes);
  const [active, setActive] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("");
  const items = toc === false ? [] : (toc ?? auto);

  const { scrollYProgress } = useScroll({ target: articleRef, offset: ["start start", "end end"] });

  React.useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (readingMinutes === undefined) {
      const words = (body.textContent ?? "").trim().split(/\s+/).filter(Boolean).length;
      setMinutes(Math.max(1, Math.round(words / 220)));
    }
    if (toc !== undefined) return;
    const seen = new Set<string>();
    const found: BlogTocItem[] = [];
    body.querySelectorAll<HTMLHeadingElement>("h2, h3").forEach((h) => {
      let id = h.id || slug(h.textContent ?? "") || "section";
      let n = 2;
      const base = id;
      while (seen.has(id)) id = `${base}-${n++}`;
      seen.add(id);
      h.id = id;
      found.push({ id, title: h.textContent ?? "", level: h.tagName === "H3" ? 3 : 2 });
    });
    setAuto(found);
  }, [children, toc, readingMinutes]);

  React.useEffect(() => {
    if (!items.length) return;
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl ?? window.location.href);
      setStatus(labels.linkCopied);
    } catch {
      setStatus(labels.copyFailed);
    }
  };

  const fmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }), [locale]);
  const d = new Date(date);
  const reveal = (i: number) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    animate: { opacity: 1, y: 0 },
    transition: reducedMotion ? { ...reducedTransition } : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });
  const titleId = `${uid}-title`;

  const tocList = items.length > 0 && (
    <ol className="flex flex-col gap-1 text-sm">
      {items.map((i) => (
        <li key={i.id} className={i.level === 3 ? "ps-4" : undefined}>
          <a
            href={`#${i.id}`}
            aria-current={active === i.id ? "location" : undefined}
            className={cn(
              "block rounded-sm border-s-2 py-1 ps-3 transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              active === i.id
                ? "border-primary font-medium text-foreground"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {i.title}
          </a>
        </li>
      ))}
    </ol>
  );

  const initials = author.name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  const avatar = (size: string) =>
    author.avatar ? (
      <img src={author.avatar.src} alt={author.avatar.alt ?? ""} className={cn("shrink-0 rounded-full object-cover", size)} />
    ) : (
      <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-full bg-muted text-sm font-semibold", size)}>
        {initials}
      </span>
    );

  return (
    <div className={cn("w-full text-foreground", className)} {...props}>
      {!reducedMotion && (
        <motion.div
          aria-hidden="true"
          style={{ scaleX: scrollYProgress }}
          className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-primary rtl:origin-right"
        />
      )}

      <article ref={articleRef} aria-labelledby={titleId} className="mx-auto w-full max-w-6xl px-6 py-12 md:py-20">
        <header className="mx-auto flex max-w-3xl flex-col gap-5 text-start">
          {category && (
            <motion.p {...reveal(0)} className="text-sm font-medium uppercase tracking-wide text-primary">
              {category}
            </motion.p>
          )}
          <motion.h1 {...reveal(1)} id={titleId} className="text-balance text-4xl font-semibold tracking-tight md:text-5xl">
            {title}
          </motion.h1>
          {excerpt && (
            <motion.p {...reveal(2)} className="text-pretty text-lg text-muted-foreground">
              {excerpt}
            </motion.p>
          )}
          <motion.div {...reveal(3)} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2.5">
              {avatar("size-8")}
              <span>
                {labels.by} <span className="font-medium text-foreground">{author.name}</span>
              </span>
            </span>
            <time dateTime={d.toISOString()}>{fmt.format(d)}</time>
            {minutes !== undefined && <span>{labels.minRead.replace("{count}", String(minutes))}</span>}
          </motion.div>
        </header>

        {(cover || coverVisual) && (
          <motion.figure {...reveal(4)} className="mx-auto mt-10 max-w-5xl">
            <div className="aspect-[16/9] overflow-hidden rounded-[var(--radius)] border border-border bg-muted">
              {cover ? (
                <img src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} decoding="async" className="size-full object-cover" />
              ) : (
                <div aria-hidden="true" className="size-full">
                  {coverVisual}
                </div>
              )}
            </div>
            {coverCaption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{coverCaption}</figcaption>}
          </motion.figure>
        )}

        <div className={cn("mx-auto mt-12 grid max-w-5xl gap-12", items.length > 0 && "lg:grid-cols-[minmax(0,1fr)_14rem]")}>
          <div className="min-w-0 max-w-3xl text-start">
            {items.length > 0 && (
              <details className="mb-8 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground lg:hidden">
                <summary className="cursor-pointer rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  {labels.onThisPage}
                </summary>
                <nav aria-label={labels.onThisPage} className="mt-3">
                  {tocList}
                </nav>
              </details>
            )}

            <div ref={bodyRef} className={prose}>
              {children}
            </div>

            {tags && tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2">
                <span className="sr-only">{labels.tags}</span>
                {tags.map((t) => (
                  <span key={t} className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                    {t}
                  </span>
                ))}
              </div>
            )}

            <div className="mt-8 flex items-center gap-3">
              <button
                type="button"
                onClick={copy}
                className="inline-flex h-9 items-center gap-2 rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4">
                  <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
                  <path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1" />
                </svg>
                {labels.copyLink}
              </button>
              <span role="status" aria-live="polite" className="text-sm text-muted-foreground">
                {status}
              </span>
            </div>

            <section aria-label={labels.aboutAuthor} className="mt-12 flex gap-4 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground">
              {avatar("size-14")}
              <div className="min-w-0">
                <p className="font-semibold">{author.name}</p>
                {author.role && <p className="text-sm text-muted-foreground">{author.role}</p>}
                {author.bio && <p className="mt-2 text-sm text-muted-foreground">{author.bio}</p>}
              </div>
            </section>
          </div>

          {items.length > 0 && (
            <aside className="hidden lg:block">
              <nav aria-label={labels.onThisPage} className="sticky top-24">
                <p className="mb-3 text-sm font-semibold">{labels.onThisPage}</p>
                {tocList}
              </nav>
            </aside>
          )}
        </div>
      </article>

      {related && related.length > 0 && (
        <section aria-labelledby={`${uid}-related`} className="border-t border-border">
          <div className="mx-auto w-full max-w-6xl px-6 py-14">
            <h2 id={`${uid}-related`} className="mb-6 text-start text-2xl font-semibold tracking-tight">
              {labels.related}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.href}>
                  <article className="group relative flex h-full flex-col gap-2 rounded-[var(--radius)] border border-border bg-card p-5 text-start text-card-foreground shadow-xs transition-colors duration-(--duration-base) hover:border-primary/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring">
                    {r.category && <p className="text-xs font-medium uppercase tracking-wide text-primary">{r.category}</p>}
                    <h3 className="text-balance text-lg font-semibold tracking-tight">
                      <a href={r.href} className="outline-none after:absolute after:inset-0 after:content-['']">
                        {r.title}
                      </a>
                    </h3>
                    {r.excerpt && <p className="line-clamp-3 text-sm text-muted-foreground">{r.excerpt}</p>}
                    {r.date && (
                      <time dateTime={new Date(r.date).toISOString()} className="mt-auto pt-2 text-xs text-muted-foreground">
                        {fmt.format(new Date(r.date))}
                      </time>
                    )}
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
