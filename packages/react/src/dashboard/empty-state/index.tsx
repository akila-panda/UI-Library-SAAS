"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reduced, spring, stagger } from "@/lib/motion";

const fade = { duration: reduced.duration, ease: [...reduced.ease] as [number, number, number, number] };

type Variant = "default" | "search" | "error" | "first-run";
type Size = "sm" | "md" | "lg";

const sizes = {
  sm: { root: "gap-3 px-4 py-8", art: "size-16", tile: "size-8 rounded-lg [&_svg]:size-4", title: "text-sm", text: "text-xs", max: "max-w-xs" },
  md: { root: "gap-4 px-6 py-12", art: "size-24", tile: "size-11 rounded-xl [&_svg]:size-5", title: "text-base", text: "text-sm", max: "max-w-sm" },
  lg: { root: "gap-5 px-8 py-16", art: "size-32", tile: "size-14 rounded-2xl [&_svg]:size-6", title: "text-xl", text: "text-base", max: "max-w-md" },
} as const satisfies Record<Size, Record<string, string>>;

const primaryTone = { outer: "bg-primary/5", inner: "bg-primary/10", icon: "text-primary" };

const tones = {
  default: primaryTone,
  search: primaryTone,
  "first-run": primaryTone,
  error: { outer: "bg-destructive/5", inner: "bg-destructive/10", icon: "text-destructive" },
} as const satisfies Record<Variant, { outer: string; inner: string; icon: string }>;

function Glyph({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const glyphs: Record<Variant, React.ReactNode> = {
  default: (
    <Glyph>
      <path d="M4 13.5 6.5 5h11L20 13.5" />
      <path d="M4 13.5V18a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4.5h-4.5a2.5 2.5 0 0 1-5 0z" />
    </Glyph>
  ),
  search: (
    <Glyph>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Glyph>
  ),
  error: (
    <Glyph>
      <path d="M12 3.5 21.5 20h-19z" />
      <path d="M12 10v4.5m0 2.5v.01" />
    </Glyph>
  ),
  "first-run": (
    <Glyph>
      <path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5m7 7L18 18M18 6l-2.5 2.5m-7 7L6 18" />
    </Glyph>
  ),
};

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Short heading, e.g. "No projects yet". */
  title: string;
  /** One or two sentences explaining what to do next. */
  description?: string;
  /** Glyph shown in the centre tile. Defaults to one chosen by `variant`. */
  icon?: React.ReactNode;
  /** Replaces the built-in artwork entirely (decorative, hidden from assistive tech). */
  illustration?: React.ReactNode;
  /** Primary action. Rendered first, so it is the first focusable element. */
  action?: React.ReactNode;
  /** Secondary action, rendered after `action`. */
  secondaryAction?: React.ReactNode;
  /** Sets the glyph and tone: `error` uses the destructive colour. @default "default" */
  variant?: Variant;
  /** Controls spacing, artwork and type scale. @default "md" */
  size?: Size;
  /** Heading level (1–6) so the title fits the page outline. @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
}

/** Friendly placeholder for empty lists, searches, errors and first runs. The artwork blooms once on mount. */
export function EmptyState({
  title,
  description,
  icon,
  illustration,
  action,
  secondaryAction,
  variant = "default",
  size = "md",
  headingLevel = 3,
  className,
  ...props
}: EmptyStateProps) {
  const reduce = useReducedMotion();
  const s = sizes[size];
  const tone = tones[variant];
  const Heading: React.ElementType = `h${headingLevel}`;

  /** Layer `i` blooms in after the previous one, once, when scrolled into view. */
  const bloom = (i: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 },
    whileInView: reduce ? { opacity: 1 } : { opacity: 1, scale: 1 },
    viewport: { once: true },
    transition: reduce ? fade : { ...spring.gentle, delay: i * stagger.base },
  });

  return (
    <div
      data-slot="empty-state"
      data-variant={variant}
      data-size={size}
      className={cn("flex flex-col items-center text-center", s.root, className)}
      {...props}
    >
      <div data-slot="empty-state-illustration" aria-hidden="true" className={cn("relative grid shrink-0 place-items-center", s.art)}>
        {illustration ? (
          <motion.div className="grid size-full place-items-center" {...bloom(0)}>
            {illustration}
          </motion.div>
        ) : (
          <>
            <motion.span className={cn("absolute inset-0 rounded-full", tone.outer)} {...bloom(0)} />
            <motion.span className={cn("absolute inset-[14%] rounded-full", tone.inner)} {...bloom(1)} />
            <motion.span
              className={cn("relative grid place-items-center border border-border bg-card shadow-sm", s.tile, tone.icon)}
              {...bloom(2)}
            >
              {icon ?? glyphs[variant]}
            </motion.span>
          </>
        )}
      </div>

      <div className={cn("flex flex-col gap-1", s.max)}>
        <Heading className={cn("font-semibold tracking-tight text-foreground text-balance", s.title)}>{title}</Heading>
        {description ? <p className={cn("text-muted-foreground text-pretty", s.text)}>{description}</p> : null}
      </div>

      {action || secondaryAction ? (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {action}
          {secondaryAction}
        </div>
      ) : null}
    </div>
  );
}
