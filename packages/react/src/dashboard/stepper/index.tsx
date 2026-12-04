"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced } from "@/lib/motion";

export interface StepperStep {
  title: string;
  description?: string;
  /** Shown instead of the number while the step is current or upcoming. Decorative. */
  icon?: React.ReactNode;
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
        const done = i < current;
        const active = i === current;
        const last = i === steps.length - 1;
        const canClick = clickable && done;
        const status = done ? "completed" : active ? "current" : "upcoming";

        const indicator = (
          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 inline-flex size-8 shrink-0 items-center justify-center rounded-full border-2 bg-background text-sm font-medium tabular-nums transition-colors duration-(--duration-base)",
              done && "border-primary bg-primary text-primary-foreground",
              active && "border-primary text-primary",
              !done && !active && "border-border text-muted-foreground",
            )}
          >
            {done ? <Check still={!!reducedMotion} /> : step.icon ?? i + 1}
          </span>
        );
        const text = (
          <span className={cn("flex flex-col text-start", !active && "max-sm:sr-only")}>
            <span className={cn("text-sm font-medium", done || active ? "text-foreground" : "text-muted-foreground")}>
              {step.title}
              <span className="sr-only">, {status}</span>
            </span>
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
