"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced, spring } from "@/lib/motion";

export interface StepperStep {
  title: string;
  description?: string;
  /** Shown instead of the number while the step is current or upcoming. Decorative. */
  icon?: React.ReactNode;
  /** Marked "Optional" under the title. */
  optional?: boolean;
  /** Shows an error badge on the step (e.g. it failed validation). */
  error?: boolean;
}

export interface StepperProps extends Omit<React.ComponentPropsWithoutRef<"ol">, "children"> {
  steps: StepperStep[];
  /** Zero-based index of the current step. @default 0 */
  current?: number;
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** Completed steps become buttons that call `onStepChange`. @default false */
  clickable?: boolean;
  /** Called with the index of the clicked step (requires `clickable`). */
  onStepChange?: (index: number) => void;
}

function Check({ still }: { still: boolean }) {
  // The tick is revealed left to right with clip-path, so only a compositor-friendly property animates.
  return (
    <motion.svg
      viewBox="0 0 16 16"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      initial={still ? false : { clipPath: "inset(0 100% 0 0)" }}
      animate={{ clipPath: "inset(0 0% 0 0)" }}
      transition={still ? reduced : { duration: duration.base, ease: ease.enter }}
    >
      <path d="m3 8.5 3.2 3.2L13 4.5" />
    </motion.svg>
  );
}

export function Stepper({ steps, current = 0, orientation = "horizontal", clickable = false, onStepChange, className, ...props }: StepperProps) {
  const reducedMotion = useReducedMotion();
  const vertical = orientation === "vertical";
  const fill = reducedMotion ? { duration: 0 } : { duration: duration.slow, ease: ease.standard };

  return (
    <ol aria-label="Progress" className={cn("m-0 flex list-none p-0", vertical ? "flex-col" : "w-full items-start", className)} {...props}>
      {steps.map((step, i) => {
        const done = i < current && !step.error;
        const active = i === current;
        const bad = !!step.error;
        const last = i === steps.length - 1;
        const canClick = clickable && done;
        const status = done ? "completed" : active ? "current" : "upcoming";

        const indicator = (
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 bg-background text-sm font-medium tabular-nums transition-colors duration-(--duration-base)",
              done && "border-primary bg-primary text-primary-foreground",
              active && !bad && "border-primary text-primary",
              bad && "border-destructive bg-destructive/10 text-destructive",
              !done && !active && !bad && "border-border text-muted-foreground",
            )}
          >
            {active && !bad && !reducedMotion && (
              <motion.span className="absolute -inset-1 rounded-full border-2 border-primary/30" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={spring.playful} />
            )}
            {bad ? "!" : done ? <Check still={!!reducedMotion} /> : step.icon ?? i + 1}
          </span>
        );
        const text = (
          <span className={cn("flex flex-col text-start", !active && "max-sm:sr-only")}>
            <span className={cn("text-sm font-medium", done || active ? "text-foreground" : "text-muted-foreground")}>
              {step.title}
              <span className="sr-only">, {bad ? "has errors" : status}</span>
            </span>
            {step.optional ? <span className="text-xs text-muted-foreground">Optional</span> : null}
            {step.description ? <span className="text-xs text-muted-foreground">{step.description}</span> : null}
          </span>
        );
        const body = (
          <>
            {indicator}
            {text}
          </>
        );
        const bodyClass = cn("flex items-center gap-3", vertical && "items-start");

        return (
          <li
            key={`${step.title}-${i}`}
            aria-current={active ? "step" : undefined}
            className={cn("relative flex", vertical ? "gap-3 pb-8 last:pb-0" : "items-center", !vertical && !last && "flex-1")}
          >
            {canClick ? (
              <button
                type="button"
                onClick={() => onStepChange?.(i)}
                className={cn(bodyClass, "-m-1 rounded-lg p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}
              >
                {body}
              </button>
            ) : (
              <div className={bodyClass}>{body}</div>
            )}

            {!last ? (
              <span
                aria-hidden="true"
                className={cn(
                  "overflow-hidden bg-border",
                  vertical ? "absolute start-[calc(1rem-0.5px)] top-9 bottom-1 w-px" : "mx-3 h-px min-w-6 flex-1",
                )}
              >
                <motion.span
                  className={cn("block size-full bg-primary", vertical ? "origin-top" : "origin-left rtl:origin-right")}
                  initial={false}
                  animate={vertical ? { scaleY: done ? 1 : 0 } : { scaleX: done ? 1 : 0 }}
                  transition={fill}
                />
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

/* ── useStepFlow: multi-step form logic ───────────────────────────────────────
   Validates the current step before moving on, keeps each step's errors, moves focus to the
   new step's heading (so screen readers hear it), and remembers completed steps for back-navigation. */

export interface StepFlowOptions {
  count: number;
  /** Return true (or an error string/false) for the step being left. Async allowed. */
  validate?: (index: number) => boolean | string | Promise<boolean | string>;
  initial?: number;
}

export function useStepFlow({ count, validate, initial = 0 }: StepFlowOptions) {
  const [current, setCurrent] = React.useState(initial);
  const [errors, setErrors] = React.useState<Record<number, string | true>>({});
  const [busy, setBusy] = React.useState(false);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) return void (first.current = false);
    headingRef.current?.focus();
  }, [current]);

  const check = async (i: number) => {
    if (!validate) return true;
    setBusy(true);
    try {
      const r = await validate(i);
      setErrors((e) => {
        const n = { ...e };
        if (r === true) delete n[i];
        else n[i] = r === false ? true : r;
        return n;
      });
      return r === true;
    } finally {
      setBusy(false);
    }
  };

  return {
    current,
    busy,
    errors,
    isFirst: current === 0,
    isLast: current === count - 1,
    /** Attach to the step's heading (`tabIndex={-1}` is added for you via headingProps). */
    headingProps: { ref: headingRef, tabIndex: -1, className: "outline-none" } as const,
    next: async () => {
      if (await check(current)) setCurrent((c) => Math.min(count - 1, c + 1));
    },
    back: () => setCurrent((c) => Math.max(0, c - 1)),
    goTo: async (i: number) => {
      if (i < current) return setCurrent(i);
      for (let k = current; k < i; k++) if (!(await check(k))) return setCurrent(k);
      setCurrent(i);
    },
    /** Merge into `steps` so the Stepper shows error badges. */
    withErrors: <T extends StepperStep>(steps: T[]) => steps.map((s, i) => ({ ...s, error: !!errors[i] })),
  };
}
