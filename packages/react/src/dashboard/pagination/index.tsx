"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

export interface PaginationProps extends Omit<React.ComponentPropsWithoutRef<"nav">, "onChange"> {
  /** Current page, 1-based. */
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Page buttons shown on each side of the current page. @default 1 */
  siblings?: number;
  /** "numbers": page buttons. "simple": previous / next with a counter. "load-more": one button. @default "numbers" */
  variant?: "numbers" | "simple" | "load-more";
}

const range = (from: number, to: number) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);

function getItems(page: number, total: number, siblings: number): (number | "start-ellipsis" | "end-ellipsis")[] {
  if (total <= siblings * 2 + 5) return range(1, total);
  const left = Math.max(page - siblings, 1);
  const right = Math.min(page + siblings, total);
  const showLeft = left > 2;
  const showRight = right < total - 1;
  const edge = siblings * 2 + 3;
  if (!showLeft && showRight) return [...range(1, edge), "end-ellipsis", total];
  if (showLeft && !showRight) return [1, "start-ellipsis", ...range(total - edge + 1, total)];
  return [1, "start-ellipsis", ...range(left, right), "end-ellipsis", total];
}

const btn =
  "relative isolate inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium tabular-nums text-foreground transition-colors duration-(--duration-instant) hover:bg-muted disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Chevron({ dir }: { dir: "prev" | "next" }) {
  // Drawn for LTR; flipped in RTL so arrows keep pointing the reading direction.
  return (
    <svg viewBox="0 0 16 16" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "prev" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
    </svg>
  );
}

export function Pagination({ page, totalPages, onPageChange, siblings = 1, variant = "numbers", className, ...props }: PaginationProps) {
  const id = React.useId();
  const reducedMotion = useReducedMotion();
  const total = Math.max(1, totalPages);
  const current = Math.min(Math.max(1, page), total);
  const go = (p: number) => p !== current && p >= 1 && p <= total && onPageChange(p);
  const live = (
    <p className="sr-only" aria-live="polite">
      Page {current} of {total}
    </p>
  );

  if (variant === "load-more") {
    const done = current >= total;
    return (
      <nav aria-label="Pagination" className={cn("flex flex-col items-center gap-2", className)} {...props}>
        {done ? (
          <p className="text-sm text-muted-foreground">All results loaded</p>
        ) : (
          <button type="button" onClick={() => go(current + 1)} className={cn(btn, "h-10 border border-border bg-background px-5")}>
            Load more
          </button>
        )}
        <p className="text-xs text-muted-foreground tabular-nums" aria-hidden="true">
          Page {current} of {total}
        </p>
        {live}
      </nav>
    );
  }

  const prev = (
    <button type="button" aria-label="Previous page" disabled={current <= 1} onClick={() => go(current - 1)} className={btn}>
      <Chevron dir="prev" />
    </button>
  );
  const next = (
    <button type="button" aria-label="Next page" disabled={current >= total} onClick={() => go(current + 1)} className={btn}>
      <Chevron dir="next" />
    </button>
  );

  if (variant === "simple") {
    return (
      <nav aria-label="Pagination" className={cn("flex items-center gap-3", className)} {...props}>
        {prev}
        <span className="text-sm text-muted-foreground tabular-nums" aria-hidden="true">
          Page {current} of {total}
        </span>
        {next}
        {live}
      </nav>
    );
  }

  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-1", className)} {...props}>
      {prev}
      <ul className="flex items-center gap-1">
        {getItems(current, total, siblings).map((item) =>
          typeof item === "number" ? (
            <li key={item}>
              <button
                type="button"
                aria-label={`Page ${item}`}
                aria-current={item === current ? "page" : undefined}
                onClick={() => go(item)}
                className={cn(btn, item === current && "text-primary-foreground hover:bg-transparent")}
              >
                {item === current ? (
                  <motion.span layoutId={`${id}-active`} transition={reducedMotion ? { duration: 0 } : spring.snappy} aria-hidden="true" className="absolute inset-0 -z-10 rounded-lg bg-primary" />
                ) : null}
                {item}
              </button>
            </li>
          ) : (
            <li key={item} aria-hidden="true" className="inline-flex h-9 min-w-9 items-center justify-center text-sm text-muted-foreground">
              …
            </li>
          ),
        )}
      </ul>
      {next}
      {live}
    </nav>
  );
}
