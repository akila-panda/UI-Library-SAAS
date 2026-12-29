"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface FeatureTab {
  /** Unique id. Also the value used by `value` / `defaultValue`. */
  id: string;
  /** Text in the tab. */
  label: React.ReactNode;
  /** Optional icon before the label. Decorative. */
  icon?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  /** Short points under the description. Items past the 8th appear together. */
  bullets?: React.ReactNode[];
  /** Screenshot. `alt` is required. */
  image?: { src: string; alt: string; width?: number; height?: number };
  /** Custom visual shown instead of `image`. */
  visual?: React.ReactNode;
  /** Accessible name for `visual`. Without it the visual is hidden from assistive tech. */
  visualLabel?: string;
  /** Link or button under the copy. */
  action?: React.ReactNode;
}

export interface FeaturesTabsProps
  extends Omit<React.ComponentProps<"section">, "title" | "defaultValue" | "onChange"> {
  tabs: FeatureTab[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Selected tab id (controlled). */
  value?: string;
  /** Initially selected tab id. @default the first tab */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** Accessible name of the tab list. @default "Features" */
  tabsLabel?: string;
  /** CSS aspect-ratio of the screenshot frame. @default "16 / 10" */
  aspectRatio?: string;
  /** `browser` adds a window bar above the screenshot. @default "browser" */
  frame?: "browser" | "none";
}

export function FeaturesTabs({
  tabs,
  title,
  description,
  value,
  defaultValue,
  onValueChange,
  tabsLabel = "Features",
  aspectRatio = "16 / 10",
  frame = "browser",
  className,
  ...props
}: FeaturesTabsProps) {
  const uid = React.useId();
  const reducedMotion = useReducedMotion();
  const listRef = React.useRef<HTMLDivElement>(null);
  const [inner, setInner] = React.useState(defaultValue ?? tabs[0]?.id);
  const activeId = value ?? inner;
  const index = Math.max(0, tabs.findIndex((t) => t.id === activeId));
  const active = tabs[index];
  const prev = React.useRef(index);
  const [rtl, setRtl] = React.useState(false);
  const headingId = `${uid}-heading`;
  const tabId = (id: string) => `${uid}-tab-${id}`;
  const panelId = `${uid}-panel`;

  React.useEffect(() => {
    if (listRef.current) setRtl(getComputedStyle(listRef.current).direction === "rtl");
  }, []);

  const dir = (Math.sign(index - prev.current) || 1) * (rtl ? -1 : 1);
  React.useEffect(() => {
    prev.current = index;
  }, [index]);

  const select = (id: string, focus = false) => {
    if (value === undefined) setInner(id);
    onValueChange?.(id);
    const el = document.getElementById(tabId(id));
    if (focus) el?.focus();
    el?.scrollIntoView({ inline: "nearest", block: "nearest", behavior: reducedMotion ? "auto" : "smooth" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const flip = rtl ? -1 : 1;
    let next = index;
    if (e.key === "ArrowRight") next = index + flip;
    else if (e.key === "ArrowLeft") next = index - flip;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    select(tabs[(next + tabs.length) % tabs.length].id, true);
  };

  if (!active) return null;

  const enter = (i: number) =>
    reducedMotion
      ? { ...reducedTransition }
      : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base };

  const shown = active.image ? (
    <img
      src={active.image.src}
      alt={active.image.alt}
      width={active.image.width}
      height={active.image.height}
      loading="lazy"
      decoding="async"
      className="size-full object-cover object-top"
    />
  ) : (
    <div
      role={active.visualLabel ? "img" : undefined}
      aria-label={active.visualLabel}
      aria-hidden={active.visualLabel ? undefined : true}
      className="size-full"
    >
      {active.visual}
    </div>
  );

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-6xl px-6 py-16 text-foreground md:py-24", className)}
      {...props}
    >
      {(title || description) && (
        <header className="mx-auto mb-10 max-w-2xl text-center">
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>}
        </header>
      )}

      <div
        ref={listRef}
        role="tablist"
        aria-label={tabsLabel}
        onKeyDown={onKeyDown}
        className="mx-auto flex w-fit max-w-full snap-x gap-1 overflow-x-auto rounded-full border border-border bg-muted p-1 [scrollbar-width:none]"
      >
        {tabs.map((t) => {
          const selected = t.id === active.id;
          return (
            <button
              key={t.id}
              id={tabId(t.id)}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={panelId}
              tabIndex={selected ? 0 : -1}
              onClick={() => select(t.id)}
              className={cn(
                "relative isolate flex shrink-0 snap-start items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                selected ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {selected && (
                <motion.span
                  layoutId={reducedMotion ? undefined : `${uid}-pill`}
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 rounded-full bg-primary shadow-xs"
                  transition={spring.snappy}
                />
              )}
              {t.icon && (
                <span aria-hidden="true" className="inline-flex size-4 items-center justify-center">
                  {t.icon}
                </span>
              )}
              {t.label}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={tabId(active.id)}
        tabIndex={0}
        className="mt-10 rounded-[var(--radius)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active.id}
            exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
            className="grid items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12"
          >
            <div className="flex flex-col items-start gap-4 text-start">
              <motion.h3
                initial={{ opacity: 0, x: reducedMotion ? 0 : dir * distance.reveal }}
                animate={{ opacity: 1, x: 0 }}
                transition={enter(0)}
                className="text-balance text-2xl font-semibold tracking-tight"
              >
                {active.title}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, x: reducedMotion ? 0 : dir * distance.reveal }}
                animate={{ opacity: 1, x: 0 }}
                transition={enter(1)}
                className="text-pretty text-base text-muted-foreground"
              >
                {active.description}
              </motion.p>
              {active.bullets && (
                <ul className="flex flex-col gap-2.5">
                  {active.bullets.map((b, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: reducedMotion ? 0 : dir * distance.reveal }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={enter(i + 2)}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                      <span>{b}</span>
                    </motion.li>
                  ))}
                </ul>
              )}
              {active.action && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={enter(2 + (active.bullets?.length ?? 0))}
                >
                  {active.action}
                </motion.div>
              )}
            </div>

            <motion.div
              initial={{ opacity: 0, x: reducedMotion ? 0 : dir * distance.reveal }}
              animate={{ opacity: 1, x: 0 }}
              transition={enter(1)}
              style={{ aspectRatio }}
              className="relative flex w-full flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm"
            >
              {frame === "browser" && (
                <div aria-hidden="true" className="flex h-8 shrink-0 items-center gap-1.5 border-b border-border bg-muted/50 px-3">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                </div>
              )}
              <div className="relative min-h-0 flex-1">{shown}</div>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
