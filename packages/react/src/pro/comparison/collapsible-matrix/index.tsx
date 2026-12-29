"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced, stagger } from "@/lib/motion";

export type MatrixValue = boolean | string | number;

export interface MatrixPlan {
  id: string;
  name: string;
  /** Price or short line under the name. */
  price?: React.ReactNode;
  description?: React.ReactNode;
  /** Small label above the name, for example "Most popular". */
  badge?: string;
  /** Tints this plan's column. */
  highlighted?: boolean;
  /** Button or link shown in the header. */
  cta?: React.ReactNode;
}

export interface MatrixFeature {
  id: string;
  name: React.ReactNode;
  /** Short note under the name. */
  hint?: string;
  /** Value per plan id. `true` shows a check, `false` or a missing id a dash, text or a number is shown as is. */
  values: Record<string, MatrixValue>;
}

export interface MatrixGroup {
  id: string;
  title: string;
  features: MatrixFeature[];
}

export interface MatrixLabels {
  included: string;
  notIncluded: string;
  expandAll: string;
  collapseAll: string;
  features: (count: number) => string;
  status: (open: number, total: number) => string;
}

export interface CollapsibleMatrixProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  plans: MatrixPlan[];
  groups: MatrixGroup[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Group ids open at first, or "all". @default first group */
  defaultOpen?: string[] | "all";
  /** Keep the plan header at the top while scrolling (wide screens). @default true */
  stickyHeader?: boolean;
  labels?: Partial<MatrixLabels>;
  /** Heading element. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const defaultLabels: MatrixLabels = {
  included: "Included",
  notIncluded: "Not included",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  features: (n) => (n === 1 ? "1 feature" : `${n} features`),
  status: (open, total) => `${open} of ${total} groups expanded`,
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const icon = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function Cell({ value, labels }: { value: MatrixValue | undefined; labels: MatrixLabels }) {
  if (value === true)
    return (
      <>
        <svg {...icon} className="mx-auto size-4 text-chart-2"><path d="m3.5 8.5 3 3 6-7" /></svg>
        <span className="sr-only">{labels.included}</span>
      </>
    );
  if (value === false || value == null)
    return (
      <>
        <svg {...icon} className="mx-auto size-4 text-muted-foreground"><path d="M4.5 8h7" /></svg>
        <span className="sr-only">{labels.notIncluded}</span>
      </>
    );
  return <span className="tabular-nums">{value}</span>;
}

/** Plan comparison matrix with collapsible feature groups, a sticky plan header and an expand-all control. */
export function CollapsibleMatrix({
  plans,
  groups,
  title,
  description,
  defaultOpen,
  stickyHeader = true,
  labels: labelOverrides,
  as: Heading = "h2",
  className,
  ...props
}: CollapsibleMatrixProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides };
  const reducedMotion = useReducedMotion();
  const [touched, setTouched] = React.useState(false);
  const [open, setOpen] = React.useState<Set<string>>(
    () => new Set(defaultOpen === "all" ? groups.map((g) => g.id) : (defaultOpen ?? groups.slice(0, 1).map((g) => g.id))),
  );

  const toggle = (id: string) => {
    setTouched(true);
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  const openCount = groups.filter((g) => open.has(g.id)).length;
  const allOpen = openCount === groups.length;
  const toggleAll = () => {
    setTouched(true);
    setOpen(new Set(allOpen ? [] : groups.map((g) => g.id)));
  };

  const head = cn("border-b border-border bg-background", stickyHeader && "md:sticky md:top-0 md:z-20");

  return (
    <section aria-labelledby={title ? `${uid}-title` : undefined} className={cn("mx-auto w-full max-w-6xl px-6 py-16", className)} {...props}>
      {(title || description) && (
        <div className="mb-10 flex flex-col items-center gap-3 text-center">
          {title && <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>}
          {description && <p className="max-w-2xl text-muted-foreground text-pretty">{description}</p>}
        </div>
      )}

      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={toggleAll}
          className={cn("h-9 rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors duration-(--duration-fast) hover:bg-muted", focus)}
        >
          {allOpen ? labels.collapseAll : labels.expandAll}
        </button>
        <span role="status" className="sr-only">{labels.status(openCount, groups.length)}</span>
      </div>

      <div className="relative overflow-x-auto md:overflow-visible">
        <table aria-labelledby={title ? `${uid}-title` : undefined} className="w-full min-w-[40rem] border-separate border-spacing-0 text-sm md:min-w-0">
          <thead>
            <tr>
              <th scope="col" className={cn(head, "sticky start-0 z-30 w-[30%] min-w-44 px-4 py-5 text-start align-bottom font-medium text-muted-foreground md:z-20")}>
                <span className="sr-only">Features</span>
              </th>
              {plans.map((p) => (
                <th key={p.id} scope="col" className={cn(head, "px-4 py-5 text-start align-bottom font-normal", p.highlighted && "bg-muted")}>
                  {p.badge && <span className="mb-2 inline-block rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{p.badge}</span>}
                  <span className="block text-base font-semibold">{p.name}</span>
                  {p.price && <span className="mt-0.5 block text-muted-foreground">{p.price}</span>}
                  {p.description && <span className="mt-1 block text-xs text-muted-foreground text-pretty">{p.description}</span>}
                  {p.cta && <span className="mt-3 block">{p.cta}</span>}
                </th>
              ))}
            </tr>
          </thead>

          {groups.map((g) => {
            const isOpen = open.has(g.id);
            return (
              <tbody key={g.id}>
                <tr>
                  <th scope="rowgroup" className="sticky start-0 z-10 border-b border-border bg-muted p-0 text-start">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => toggle(g.id)}
                      className={cn("flex w-full items-center justify-between gap-3 px-4 py-3 text-start font-medium", focus)}
                    >
                      <span>
                        {g.title}
                        <span className="ms-2 text-xs font-normal text-muted-foreground">{labels.features(g.features.length)}</span>
                      </span>
                      <svg {...icon} className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-fast) motion-reduce:transition-none", isOpen && "rotate-180")}>
                        <path d="m4 6 4 4 4-4" />
                      </svg>
                    </button>
                  </th>
                  <td colSpan={plans.length} className="border-b border-border bg-muted" />
                </tr>
                {isOpen &&
                  g.features.map((f, i) => (
                    <motion.tr
                      key={f.id}
                      initial={touched ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={reducedMotion ? reduced : { duration: duration.base, ease: ease.enter, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                    >
                      <th scope="row" className="sticky start-0 z-10 border-b border-border bg-background px-4 py-3 text-start font-normal">
                        {f.name}
                        {f.hint && <span className="block text-xs text-muted-foreground">{f.hint}</span>}
                      </th>
                      {plans.map((p) => (
                        <td key={p.id} className={cn("border-b border-border px-4 py-3 text-center", p.highlighted && "bg-muted/40")}>
                          <Cell value={f.values[p.id]} labels={labels} />
                        </td>
                      ))}
                    </motion.tr>
                  ))}
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );
}
