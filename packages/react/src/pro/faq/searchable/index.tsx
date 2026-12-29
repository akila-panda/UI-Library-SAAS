"use client";

import * as React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

export interface FaqItem {
  /** Stable id. Defaults to the item's index. */
  id?: string;
  question: string;
  answer: React.ReactNode;
  /** Extra words that should match a search but are not shown. */
  keywords?: string[];
}

export interface FaqSearchableProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  items: FaqItem[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Allow several answers open at once. */
  multiple?: boolean;
  /** Id of the item open on first render. */
  defaultOpen?: string;
  /** Key that focuses the search box from anywhere on the page, or `false` to disable. */
  shortcut?: string | false;
  /** Initial query. */
  defaultQuery?: string;
  labels?: Partial<FaqSearchableLabels>;
}

export interface FaqSearchableLabels {
  searchLabel: string;
  placeholder: string;
  clear: string;
  /** Announced and shown under the search box. */
  results: (count: number, query: string) => string;
  emptyTitle: string;
  emptyHint: string;
  emptyAction: string;
}

const defaultLabels: FaqSearchableLabels = {
  searchLabel: "Search questions",
  placeholder: "Search questions…",
  clear: "Clear search",
  results: (n) => (n === 1 ? "1 result" : `${n} results`),
  emptyTitle: "No matching questions",
  emptyHint: "Try different words or fewer of them.",
  emptyAction: "Clear search",
};

/** Lower-case, accent-insensitive. */
const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Plain text of a ReactNode, for searching answers. */
function textOf(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(" ");
  if (React.isValidElement(node)) return textOf((node.props as { children?: React.ReactNode }).children);
  return "";
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${terms.map(escapeRe).join("|")})`, "gi"));
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-primary/20 text-foreground">
            {p}
          </mark>
        ) : (
          <React.Fragment key={i}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4 4" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);
const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-(--ease-standard) group-data-[state=open]:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 9 5 5 5-5" />
  </svg>
);

export function FaqSearchable({
  items,
  title,
  description,
  multiple = false,
  defaultOpen,
  shortcut = "/",
  defaultQuery = "",
  labels: labelProp,
  className,
  ...props
}: FaqSearchableProps) {
  const labels = { ...defaultLabels, ...labelProp };
  const reduced = useReducedMotion();
  const uid = React.useId();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState(defaultQuery);
  const deferred = React.useDeferredValue(query);
  const [open, setOpen] = React.useState<string[]>(defaultOpen ? [defaultOpen] : []);

  const all = React.useMemo(
    () =>
      items.map((it, i) => ({
        ...it,
        id: it.id ?? `faq-${i}`,
        haystack: norm([it.question, textOf(it.answer), ...(it.keywords ?? [])].join(" ")),
        q: norm(it.question),
      })),
    [items],
  );

  const terms = React.useMemo(() => norm(deferred).split(/\s+/).filter(Boolean), [deferred]);
  const results = React.useMemo(() => {
    if (!terms.length) return all;
    return all
      .filter((it) => terms.every((t) => it.haystack.includes(t)))
      .map((it) => ({ it, score: terms.reduce((s, t) => s + (it.q.includes(t) ? 2 : 1), 0) }))
      .sort((a, b) => b.score - a.score) // stable: ties keep authored order
      .map((r) => r.it);
  }, [all, terms]);

  // A single match opens itself so the answer is already visible.
  React.useEffect(() => {
    if (terms.length && results.length === 1) setOpen([results[0].id]);
  }, [terms, results]);

  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== shortcut || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const highlightTerms = React.useMemo(() => deferred.trim().split(/\s+/).filter(Boolean), [deferred]);
  const active = terms.length > 0;

  const onValueChange = (next: string[]) => {
    if (multiple) return setOpen(next);
    const added = next.find((v) => !open.includes(v));
    setOpen(added ? [added] : []);
  };

  return (
    <section data-slot="faq-searchable" aria-labelledby={title ? `${uid}-title` : undefined} className={cn("w-full py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto w-full max-w-3xl px-6">
        {(title || description) && (
          <header className="mb-8 text-center">
            {title && (
              <h2 id={`${uid}-title`} className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}

        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center text-muted-foreground">
            <SearchIcon />
          </span>
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                e.preventDefault();
                setQuery("");
              }
            }}
            placeholder={labels.placeholder}
            aria-label={labels.searchLabel}
            aria-controls={`${uid}-list`}
            autoComplete="off"
            spellCheck={false}
            className="h-11 w-full rounded-[var(--radius)] border border-input bg-background ps-9 pe-20 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="absolute inset-y-0 end-2 flex items-center gap-1">
            {query ? (
              <button
                type="button"
                aria-label={labels.clear}
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <CloseIcon />
              </button>
            ) : (
              shortcut && (
                <kbd aria-hidden className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-xs text-muted-foreground sm:block">
                  {shortcut}
                </kbd>
              )
            )}
          </div>
        </div>

        <p role="status" className={cn("mt-2 min-h-5 text-sm leading-5 text-muted-foreground", !active && "sr-only")}>
          {active ? labels.results(results.length, deferred.trim()) : ""}
        </p>

        <div id={`${uid}-list`} className="mt-4">
          {results.length === 0 ? (
            <div className="rounded-[var(--radius)] border border-dashed border-border px-6 py-12 text-center">
              <p className="font-medium text-foreground">{labels.emptyTitle}</p>
              <p className="mt-1 text-sm text-muted-foreground">{labels.emptyHint}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="mt-4 inline-flex h-9 items-center rounded-[var(--radius)] border border-border bg-background px-3 text-sm font-medium hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {labels.emptyAction}
              </button>
            </div>
          ) : (
            <Accordion.Root type="multiple" value={open} onValueChange={onValueChange} className="divide-y divide-border rounded-[var(--radius)] border border-border bg-card">
              {results.map((it, i) => (
                <Accordion.Item key={it.id} value={it.id} asChild>
                  <motion.div
                    layout={reduced ? false : "position"}
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      layout: spring.snappy,
                      duration: reduced ? duration.fast : duration.base,
                      ease: reduced ? ease.standard : ease.enter,
                      delay: reduced ? 0 : Math.min(i, stagger.maxItems) * stagger.base,
                    }}
                  >
                    <Accordion.Header className="m-0">
                      <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-base font-medium text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                        <span>
                          <Highlight text={it.question} terms={highlightTerms} />
                        </span>
                        <ChevronIcon />
                      </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Content>
                      {/* Height changes instantly; the answer is revealed with clip-path + opacity (no layout animation). */}
                      <motion.div
                        initial={reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                        animate={reduced ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                        transition={{ duration: reduced ? duration.fast : duration.base, ease: ease.enter }}
                        className="px-5 pb-5 text-sm leading-relaxed text-muted-foreground"
                      >
                        {typeof it.answer === "string" ? <Highlight text={it.answer} terms={highlightTerms} /> : it.answer}
                      </motion.div>
                    </Accordion.Content>
                  </motion.div>
                </Accordion.Item>
              ))}
            </Accordion.Root>
          )}
        </div>
      </div>
    </section>
  );
}
