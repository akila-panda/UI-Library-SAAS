"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reduced as reducedTransition, spring, stagger } from "@/lib/motion";

/** `true` = included, `false` = not included, `"partial"` = limited, anything else is shown as content. */
export type ComparisonValue = boolean | "partial" | React.ReactNode;

export interface ComparisonColumn {
  /** Key used by `ComparisonRow.values`. */
  key: string;
  title: React.ReactNode;
  /** Small line under the title, e.g. a price. */
  subtitle?: React.ReactNode;
  /** Pill above the title, e.g. "Most popular". */
  badge?: React.ReactNode;
  /** Tint the column and mark it as the recommended one. */
  highlighted?: boolean;
  /** Button or link shown in the header. */
  action?: React.ReactNode;
}

export interface ComparisonRow {
  feature: React.ReactNode;
  /** Muted helper text under the feature name. */
  hint?: React.ReactNode;
  values: Record<string, ComparisonValue>;
}

export interface ComparisonGroup {
  /** Heading row for the group. Omit for a single flat list. */
  title?: React.ReactNode;
  rows: ComparisonRow[];
}

export interface ComparisonProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** `versus`: us against them, only the highlighted column is emphasised. `matrix`: plan matrix. @default "versus" */
  variant?: "versus" | "matrix";
  columns: ComparisonColumn[];
  groups: ComparisonGroup[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Accessible table caption (visually hidden). @default "Feature comparison" */
  caption?: string;
  /** Header of the first column. @default "Features" */
  featureLabel?: React.ReactNode;
  /** Screen reader text for the icons. */
  labels?: { yes: string; no: string; partial: string; recommended: string };
  /** Distance from the top of the viewport where the header sticks (px or CSS length). @default 0 */
  stickyTop?: number | string;
  /** Make the table scroll inside this height; the header then sticks inside the box. */
  maxHeight?: number | string;
}

const defaultLabels = { yes: "Included", no: "Not included", partial: "Partially included", recommended: "Recommended" };

const rowVariants = { hidden: { opacity: 0 }, shown: { opacity: 1 } };
const iconVariants = { hidden: { opacity: 0, scale: 0.6 }, shown: { opacity: 1, scale: 1 } };

function Icon({ kind, tone, label, animated }: { kind: "yes" | "no" | "partial"; tone: "primary" | "muted"; label: string; animated: boolean }) {
  const path = kind === "yes" ? "m5 12.5 4.5 4.5L19 7.5" : kind === "no" ? "M7 7l10 10M17 7 7 17" : "M7 12h10";
  const Comp = animated ? motion.span : "span";
  return (
    <Comp
      {...(animated ? { variants: iconVariants, transition: spring.snappy } : {})}
      className={cn(
        "inline-grid size-6 place-items-center rounded-full",
        kind === "yes" && tone === "primary" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5">
        <path d={path} />
      </svg>
      <span className="sr-only">{label}</span>
    </Comp>
  );
}

export function Comparison({
  variant = "versus",
  columns,
  groups,
  title,
  description,
  caption = "Feature comparison",
  featureLabel = "Features",
  labels = defaultLabels,
  stickyTop = 0,
  maxHeight,
  className,
  ...props
}: ComparisonProps) {
  const headingId = React.useId();
  const reducedMotion = useReducedMotion();
  const matrix = variant === "matrix";
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  let rowIndex = 0;

  const rowMotion = (i: number) => ({
    variants: rowVariants,
    initial: "hidden",
    whileInView: "shown",
    viewport: { once: true, amount: 0.4 },
    transition: reducedMotion
      ? { ...reducedTransition }
      : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });

  const stickyStyle: React.CSSProperties = { top: stickyTop };
  const tint = "bg-primary/5";
  const headTint = "bg-[color-mix(in_oklab,var(--primary)_10%,var(--background))]";

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full px-6 py-16 text-foreground md:py-24", matrix ? "max-w-6xl" : "max-w-4xl", className)}
      {...props}
    >
      {(title || description) && (
        <header className="mb-10 max-w-2xl text-start">
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>}
        </header>
      )}
      <div
        className={cn("relative w-full", maxHeight !== undefined ? "overflow-auto" : "overflow-x-auto md:overflow-visible")}
        style={maxHeight !== undefined ? { maxHeight } : undefined}
        tabIndex={maxHeight !== undefined ? 0 : undefined}
      >
        <table className="w-full min-w-[32rem] border-separate border-spacing-0 text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th
                scope="col"
                style={stickyStyle}
                className="sticky start-0 z-20 border-b border-border bg-background px-4 pb-4 pt-6 text-start align-bottom text-sm font-medium text-muted-foreground md:z-10"
              >
                {featureLabel}
              </th>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  style={stickyStyle}
                  className={cn(
                    "sticky z-10 border-b border-border px-4 pb-4 pt-6 text-center align-bottom font-normal",
                    col.highlighted ? cn(headTint, "rounded-t-[var(--radius)] border-x border-t border-primary/30") : "bg-background",
                  )}
                >
                  {col.badge && (
                    <span className="mb-2 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
                      {col.badge}
                    </span>
                  )}
                  <div className={cn("text-base font-semibold", !matrix && !col.highlighted && "text-muted-foreground")}>
                    {col.title}
                    {col.highlighted && <span className="sr-only"> ({labels.recommended})</span>}
                  </div>
                  {col.subtitle && <div className="mt-0.5 text-sm font-normal text-muted-foreground">{col.subtitle}</div>}
                  {col.action && <div className="mt-3">{col.action}</div>}
                </th>
              ))}
            </tr>
          </thead>
          {groups.map((group, gi) => (
            <tbody key={gi}>
              {group.title && (
                <tr>
                  <th
                    scope="rowgroup"
                    colSpan={columns.length + 1}
                    className="border-b border-border bg-muted/50 px-4 py-2 text-start text-xs font-medium uppercase tracking-wide text-muted-foreground"
                  >
                    {group.title}
                  </th>
                </tr>
              )}
              {group.rows.map((row, ri) => {
                const i = rowIndex++;
                const last = i === total - 1;
                return (
                  <motion.tr key={ri} {...rowMotion(i)}>
                    <th
                      scope="row"
                      className="sticky start-0 z-[1] border-b border-border bg-background px-4 py-3.5 text-start font-medium md:static"
                    >
                      {row.feature}
                      {row.hint && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{row.hint}</span>}
                    </th>
                    {columns.map((col) => {
                      const v = row.values[col.key];
                      const tone = matrix || col.highlighted ? "primary" : "muted";
                      const animated = !reducedMotion;
                      return (
                        <td
                          key={col.key}
                          className={cn(
                            "border-b border-border px-4 py-3.5 text-center align-middle",
                            col.highlighted && cn(tint, "border-x border-x-primary/30", last && "rounded-b-[var(--radius)] border-b-primary/30"),
                            !matrix && !col.highlighted && "text-muted-foreground",
                          )}
                        >
                          {v === true ? (
                            <Icon kind="yes" tone={tone} label={labels.yes} animated={animated} />
                          ) : v === false || v == null ? (
                            <Icon kind="no" tone="muted" label={labels.no} animated={animated} />
                          ) : v === "partial" ? (
                            <Icon kind="partial" tone="muted" label={labels.partial} animated={animated} />
                          ) : (
                            <span>{v}</span>
                          )}
                        </td>
                      );
                    })}
                  </motion.tr>
                );
              })}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
