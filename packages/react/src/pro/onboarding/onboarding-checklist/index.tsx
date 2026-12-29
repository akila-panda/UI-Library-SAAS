"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface ChecklistStep {
  id: string;
  title: string;
  description?: React.ReactNode;
  /** Button or link shown while the step is open. */
  action?: { label: string; href?: string; onClick?: () => void };
}

export interface ChecklistLabels {
  progress: (done: number, total: number) => string;
  next: string;
  hide: string;
  show: string;
  dismiss: string;
  completed: (title: string, done: number, total: number) => string;
  reopened: (title: string, done: number, total: number) => string;
}

export interface OnboardingChecklistProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "defaultValue" | "onChange"> {
  steps: ChecklistStep[];
  /** @default "Get started" */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Controlled list of completed step ids. */
  completed?: string[];
  /** Completed step ids when uncontrolled. */
  defaultCompleted?: string[];
  onCompletedChange?: (completed: string[]) => void;
  /** Called once when the last step is completed. */
  onAllDone?: () => void;
  /** Shows a dismiss button. After it is pressed the checklist is removed. */
  onDismiss?: () => void;
  /** Let the visitor hide the list. @default true */
  collapsible?: boolean;
  /** @default true */
  defaultOpen?: boolean;
  /** Heading shown when every step is done. @default "You're all set" */
  doneTitle?: React.ReactNode;
  doneDescription?: React.ReactNode;
  labels?: Partial<ChecklistLabels>;
  /** Heading element. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const defaultLabels: ChecklistLabels = {
  progress: (d, t) => `${d} of ${t} done`,
  next: "Next",
  hide: "Hide checklist",
  show: "Show checklist",
  dismiss: "Dismiss checklist",
  completed: (t, d, n) => `${t} completed. ${d} of ${n} done.`,
  reopened: (t, d, n) => `${t} marked as not done. ${d} of ${n} done.`,
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const icon = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

/** Onboarding checklist card with a segmented progress bar, a "next" step, optional actions and a done state. */
export function OnboardingChecklist({
  steps,
  title = "Get started",
  description,
  completed: controlled,
  defaultCompleted = [],
  onCompletedChange,
  onAllDone,
  onDismiss,
  collapsible = true,
  defaultOpen = true,
  doneTitle = "You're all set",
  doneDescription,
  labels: labelOverrides,
  as: Heading = "h2",
  className,
  ...props
}: OnboardingChecklistProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides };
  const reducedMotion = useReducedMotion();
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [hydrated, setHydrated] = React.useState(false);
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => {
    setHydrated(true);
    setArmed(true);
  }, []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };

  const [inner, setInner] = React.useState(defaultCompleted);
  const done = controlled ?? inner;
  const [open, setOpen] = React.useState(defaultOpen);
  const [touched, setTouched] = React.useState(false);
  const [gone, setGone] = React.useState(false);
  const [note, setNote] = React.useState("");
  const wasDone = React.useRef(false);

  const total = steps.length;
  const count = steps.filter((s) => done.includes(s.id)).length;
  const finished = total > 0 && count === total;
  const next = steps.find((s) => !done.includes(s.id));

  React.useEffect(() => {
    if (finished && !wasDone.current) onAllDone?.();
    wasDone.current = finished;
  }, [finished, onAllDone]);

  const toggle = (s: ChecklistStep) => {
    const on = !done.includes(s.id);
    const list = on ? [...done, s.id] : done.filter((x) => x !== s.id);
    if (!controlled) setInner(list);
    onCompletedChange?.(list);
    const n = steps.filter((x) => list.includes(x.id)).length;
    setNote(on ? labels.completed(s.title, n, total) : labels.reopened(s.title, n, total));
  };

  if (gone) return null;
  const bar = "grid size-5 shrink-0 place-items-center";

  return (
    <motion.section
      ref={ref}
      aria-labelledby={`${uid}-title`}
      className={cn("mx-auto w-full max-w-md rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-sm shadow-foreground/5", className)}
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : spring.gentle}
      {...(props as object)}
    >
      <header className="flex items-start gap-3 p-5 pb-4">
        <div className="min-w-0 flex-1">
          {finished ? (
            <motion.div
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reducedMotion ? reduced : spring.playful}
            >
              <Heading id={`${uid}-title`} className="text-base font-semibold">{doneTitle}</Heading>
              {doneDescription && <p className="mt-1 text-sm text-muted-foreground text-pretty">{doneDescription}</p>}
            </motion.div>
          ) : (
            <>
              <Heading id={`${uid}-title`} className="text-base font-semibold">{title}</Heading>
              {description && <p className="mt-1 text-sm text-muted-foreground text-pretty">{description}</p>}
            </>
          )}
          <p className="mt-3 text-xs font-medium text-muted-foreground tabular-nums">{labels.progress(count, total)}</p>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={count} aria-valuetext={labels.progress(count, total)} aria-label={typeof title === "string" ? title : undefined} className="mt-2 flex gap-1">
            {steps.map((s) => (
              <span key={s.id} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <span
                  className={cn("block size-full rounded-full bg-primary transition-[transform,opacity] duration-(--duration-base) ease-(--ease-enter) motion-reduce:transition-opacity motion-reduce:duration-(--duration-fast)", done.includes(s.id) ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0 motion-reduce:scale-x-100")}
                />
              </span>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {collapsible && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`${uid}-list`}
              onClick={() => {
                setTouched(true);
                setOpen((o) => !o);
              }}
              className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground", focus)}
            >
              <svg {...icon} className={cn("size-4 transition-transform duration-(--duration-fast) motion-reduce:transition-none", open && "rotate-180")}><path d="m4 6 4 4 4-4" /></svg>
              <span className="sr-only">{open ? labels.hide : labels.show}</span>
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={() => {
                setGone(true);
                onDismiss();
              }}
              className={cn("grid size-8 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground", focus)}
            >
              <svg {...icon} className="size-4"><path d="m4 4 8 8m0-8-8 8" /></svg>
              <span className="sr-only">{labels.dismiss}</span>
            </button>
          )}
        </div>
      </header>

      {open && (
        <ul id={`${uid}-list`} className="flex flex-col gap-1 px-2 pb-3">
          {steps.map((s, i) => {
            const isDone = done.includes(s.id);
            const isNext = !finished && next?.id === s.id;
            return (
              <motion.li
                key={s.id}
                initial={touched ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                transition={reducedMotion ? reduced : { duration: duration.base, ease: ease.enter, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                className={cn("flex gap-3 rounded-md p-3", isNext && "bg-muted/60")}
              >
                <span className={cn(bar, "relative mt-0.5")}>
                  <input
                    id={`${uid}-${s.id}`}
                    type="checkbox"
                    checked={isDone}
                    onChange={() => toggle(s)}
                    aria-describedby={s.description ? `${uid}-${s.id}-d` : undefined}
                    className="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded-full border-2 border-border bg-background transition-colors duration-(--duration-fast) checked:border-primary checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  />
                  <svg {...icon} className="pointer-events-none relative size-3 scale-50 text-primary-foreground opacity-0 transition-[opacity,transform] duration-(--duration-fast) ease-(--ease-enter) peer-checked:scale-100 peer-checked:opacity-100 motion-reduce:scale-100 motion-reduce:transition-opacity">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <label htmlFor={`${uid}-${s.id}`} className={cn("flex cursor-pointer items-center gap-2 text-sm font-medium", isDone && "text-muted-foreground line-through")}>
                    {s.title}
                    {isNext && <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground no-underline">{labels.next}</span>}
                  </label>
                  {s.description && <p id={`${uid}-${s.id}-d`} className="mt-0.5 text-sm text-muted-foreground text-pretty">{s.description}</p>}
                  {s.action && !isDone &&
                    (s.action.href ? (
                      <a href={s.action.href} onClick={s.action.onClick} className={cn("mt-2 inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted", focus)}>{s.action.label}</a>
                    ) : (
                      <button type="button" onClick={s.action.onClick} className={cn("mt-2 inline-flex h-8 items-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted", focus)}>{s.action.label}</button>
                    ))}
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}
      <p role="status" className="sr-only">{note}</p>
    </motion.section>
  );
}
