"use client";

import * as React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring } from "@/lib/motion";

export interface FaqItem {
  /** Stable id. Defaults to `<category id>-<index>`. */
  id?: string;
  question: string;
  answer: React.ReactNode;
}

export interface FaqCategory {
  id: string;
  label: string;
  icon?: React.ReactNode;
  items: FaqItem[];
}

export interface FaqCategorisedProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  categories: FaqCategory[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Category shown first. Defaults to the first category (or "All" when `allLabel` is set). */
  defaultCategory?: string;
  /** Adds a first tab that lists every question. Pass the tab's text. */
  allLabel?: string;
  /** Allow several answers open at once. */
  multiple?: boolean;
  /** Open the first question when a category is shown. */
  openFirst?: boolean;
  /** Accessible name of the category list. */
  categoriesLabel?: string;
}

const ALL = "__all";

function useIsDesktop() {
  const [v, setV] = React.useState(false);
  React.useEffect(() => {
    const m = window.matchMedia("(min-width: 64rem)");
    const f = () => setV(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return v;
}

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-(--ease-standard) group-data-[state=open]:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 9 5 5 5-5" />
  </svg>
);

function FaqList({
  items,
  multiple,
  openFirst,
  reduced,
}: {
  items: (FaqItem & { id: string })[];
  multiple: boolean;
  openFirst: boolean;
  reduced: boolean | null;
}) {
  const [open, setOpen] = React.useState<string[]>(openFirst && items[0] ? [items[0].id] : []);
  const onValueChange = (next: string[]) => {
    if (multiple) return setOpen(next);
    const added = next.find((v) => !open.includes(v));
    setOpen(added ? [added] : []);
  };
  return (
    <Accordion.Root type="multiple" value={open} onValueChange={onValueChange} className="divide-y divide-border rounded-[var(--radius)] border border-border bg-card">
      {items.map((it) => (
        <Accordion.Item key={it.id} value={it.id} asChild>
          <motion.div layout={reduced ? false : "position"} transition={{ layout: spring.snappy }}>
            <Accordion.Header className="m-0">
              <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-start text-base font-medium text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
                <span>{it.question}</span>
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
                {it.answer}
              </motion.div>
            </Accordion.Content>
          </motion.div>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

export function FaqCategorised({
  categories,
  title,
  description,
  defaultCategory,
  allLabel,
  multiple = false,
  openFirst = true,
  categoriesLabel = "Categories",
  className,
  ...props
}: FaqCategorisedProps) {
  const reduced = useReducedMotion();
  const uid = React.useId();
  const desktop = useIsDesktop();
  const tabRefs = React.useRef<Record<string, HTMLButtonElement | null>>({});

  const tabs = React.useMemo(() => {
    const withIds = categories.map((c) => ({ ...c, items: c.items.map((it, i) => ({ ...it, id: it.id ?? `${c.id}-${i}` })) }));
    return allLabel
      ? [{ id: ALL, label: allLabel, icon: undefined, items: withIds.flatMap((c) => c.items) }, ...withIds]
      : withIds;
  }, [categories, allLabel]);

  const [active, setActive] = React.useState(defaultCategory ?? tabs[0]?.id);
  const current = tabs.find((t) => t.id === active) ?? tabs[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    const idx = tabs.findIndex((t) => t.id === current?.id);
    const next: Record<string, number> = desktop
      ? { ArrowDown: 1, ArrowUp: -1 }
      : { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 };
    const step = next[e.key];
    let to = -1;
    if (step !== undefined) to = (idx + step + tabs.length) % tabs.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = tabs.length - 1;
    if (to < 0) return;
    e.preventDefault();
    setActive(tabs[to].id);
    tabRefs.current[tabs[to].id]?.focus();
  };

  if (!current) return null;

  return (
    <section data-slot="faq-categorised" aria-labelledby={title ? `${uid}-title` : undefined} className={cn("w-full py-16 sm:py-24", className)} {...props}>
      <div className="mx-auto w-full max-w-5xl px-6">
        {(title || description) && (
          <header className="mb-10 text-center">
            {title && (
              <h2 id={`${uid}-title`} className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}

        <div className="grid gap-6 lg:grid-cols-[14rem_1fr] lg:gap-10">
          <div
            role="tablist"
            aria-label={categoriesLabel}
            aria-orientation={desktop ? "vertical" : "horizontal"}
            onKeyDown={onKeyDown}
            className="-mx-6 flex gap-1 overflow-x-auto px-6 pb-1 lg:sticky lg:top-6 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0 lg:pb-0"
          >
            {tabs.map((t) => {
              const selected = t.id === current.id;
              return (
                <button
                  key={t.id}
                  ref={(el) => {
                    tabRefs.current[t.id] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${uid}-tab-${t.id}`}
                  aria-selected={selected}
                  aria-controls={`${uid}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(t.id)}
                  className={cn(
                    "relative flex shrink-0 items-center gap-2 rounded-[var(--radius)] px-3 py-2 text-start text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-ring",
                    selected ? "text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {selected &&
                    (reduced ? (
                      <span aria-hidden className="absolute inset-0 rounded-[var(--radius)] bg-primary" />
                    ) : (
                      <motion.span
                        layoutId={`${uid}-pill`}
                        aria-hidden
                        transition={spring.snappy}
                        className="absolute inset-0 rounded-[var(--radius)] bg-primary"
                      />
                    ))}
                  <span className="relative flex items-center gap-2">
                    {t.icon && (
                      <span aria-hidden className="grid size-4 place-items-center">
                        {t.icon}
                      </span>
                    )}
                    <span className="whitespace-nowrap">{t.label}</span>
                    <span className={cn("ms-auto text-xs tabular-nums", selected ? "text-primary-foreground/80" : "text-muted-foreground")}>
                      {t.items.length}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-tab-${current.id}`} className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -distance.reveal / 2 }}
                transition={{ duration: reduced ? duration.fast : duration.base, ease: reduced ? ease.standard : ease.enter }}
              >
                <FaqList items={current.items} multiple={multiple} openFirst={openFirst} reduced={reduced} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
