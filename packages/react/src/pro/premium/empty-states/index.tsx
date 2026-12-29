"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, stagger } from "@/lib/motion";

export type EmptyStateVariant =
  | "no-results"
  | "no-data"
  | "inbox-zero"
  | "error"
  | "offline"
  | "no-permission"
  | "first-run";

export const emptyStatePresets: Record<EmptyStateVariant, { title: string; description: string }> = {
  "no-results": { title: "No results found", description: "Try a different search, or remove some filters." },
  "no-data": { title: "Nothing here yet", description: "When there is something to show, it will appear here." },
  "inbox-zero": { title: "You're all caught up", description: "There is nothing new to review right now." },
  error: { title: "Something went wrong", description: "We couldn't load this. Please try again in a moment." },
  offline: { title: "You're offline", description: "Check your connection. We'll reload as soon as you're back." },
  "no-permission": { title: "You don't have access", description: "Ask an admin to give you permission to see this." },
  "first-run": { title: "Let's get you started", description: "Create your first item to see how it works." },
};

export interface EmptyStateProps extends Omit<React.ComponentProps<"section">, "title"> {
  variant?: EmptyStateVariant;
  title?: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Replace the drawing, or pass `null` to hide it. */
  illustration?: React.ReactNode | null;
  size?: "sm" | "md" | "lg";
  headingLevel?: 2 | 3 | 4;
  /** Adds role="status" so a state that appears later is announced. */
  announce?: boolean;
}

const base = "fill-none stroke-border stroke-[2] [stroke-linecap:round] [stroke-linejoin:round]";
const accent = "fill-none stroke-primary stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]";

const drawings: Record<EmptyStateVariant, React.ReactNode> = {
  "no-results": (
    <>
      <circle cx="54" cy="44" r="24" className={cn(base, "fill-muted")} />
      <path d="M72 62 92 82" className={accent} />
      <path d="M44 40h20M44 48h12" className={base} />
    </>
  ),
  "no-data": (
    <>
      <rect x="22" y="22" width="76" height="56" rx="8" className={cn(base, "fill-muted [stroke-dasharray:5_6]")} />
      <path d="M38 62V50M52 62V40M66 62V54M80 62V46" className={accent} />
    </>
  ),
  "inbox-zero": (
    <>
      <path d="M24 56 34 30h52l10 26v22a4 4 0 0 1-4 4H28a4 4 0 0 1-4-4z" className={cn(base, "fill-muted")} />
      <path d="M24 56h24a12 12 0 0 0 24 0h24" className={base} />
      <path d="m50 42 8 8 14-16" className={accent} />
    </>
  ),
  error: (
    <>
      <path d="M60 22 96 80H24z" className={cn(base, "fill-muted")} />
      <path d="M60 44v18" className="fill-none stroke-destructive stroke-[3] [stroke-linecap:round]" />
      <circle cx="60" cy="70" r="1.5" className="fill-destructive stroke-destructive" />
    </>
  ),
  offline: (
    <>
      <path d="M26 44a48 48 0 0 1 68 0M38 56a32 32 0 0 1 44 0M50 68a16 16 0 0 1 20 0" className={base} />
      <circle cx="60" cy="78" r="2" className="fill-border stroke-border" />
      <path d="M28 24 92 84" className={accent} />
    </>
  ),
  "no-permission": (
    <>
      <rect x="34" y="44" width="52" height="36" rx="8" className={cn(base, "fill-muted")} />
      <path d="M44 44V34a16 16 0 0 1 32 0v10" className={base} />
      <path d="M60 58v10" className={accent} />
    </>
  ),
  "first-run": (
    <>
      <rect x="28" y="24" width="64" height="56" rx="10" className={cn(base, "fill-muted [stroke-dasharray:5_6]")} />
      <path d="M60 40v24M48 52h24" className={accent} />
    </>
  ),
};

const sizes = {
  sm: { pad: "px-4 py-8", art: "h-20", title: "text-base", desc: "text-sm" },
  md: { pad: "px-6 py-12", art: "h-28", title: "text-lg", desc: "text-sm" },
  lg: { pad: "px-8 py-20", art: "h-36", title: "text-2xl", desc: "text-base" },
} as const;

export function EmptyState({
  variant = "no-data",
  title,
  description,
  actions,
  illustration,
  size = "md",
  headingLevel = 3,
  announce = false,
  className,
  ...props
}: EmptyStateProps) {
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const onScreen = useInView(ref, { amount: 0.2 });
  const preset = emptyStatePresets[variant];
  const s = sizes[size];
  const Heading = `h${headingLevel}` as "h2" | "h3" | "h4";
  const titleId = `${uid}-title`;

  const item = (i: number) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    animate: { opacity: 1, y: 0 },
    transition: reducedMotion
      ? { ...reducedTransition }
      : { duration: duration.base, ease: ease.enter, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });

  const art =
    illustration === null ? null : (
      <motion.div
        {...item(0)}
        aria-hidden="true"
        className={cn("mb-5", s.art)}
      >
        <motion.div
          className="size-full"
          animate={reducedMotion || !onScreen ? { y: 0 } : { y: [0, -distance.reveal / 2, 0] }}
          transition={
            reducedMotion || !onScreen
              ? { ...reducedTransition }
              : { duration: duration.hero * 4, ease: ease.standard, repeat: Infinity }
          }
        >
          {illustration ?? (
            <svg viewBox="0 0 120 96" className="mx-auto h-full w-auto overflow-visible">
              {drawings[variant]}
            </svg>
          )}
        </motion.div>
      </motion.div>
    );

  return (
    <section
      ref={ref}
      aria-labelledby={titleId}
      role={announce ? "status" : undefined}
      className={cn("mx-auto flex w-full max-w-md flex-col items-center text-center text-foreground", s.pad, className)}
      {...props}
    >
      {art}
      <motion.div {...item(1)}>
        <Heading id={titleId} className={cn("text-balance font-semibold tracking-tight", s.title)}>
          {title ?? preset.title}
        </Heading>
      </motion.div>
      <motion.p {...item(2)} className={cn("mt-2 text-pretty text-muted-foreground", s.desc)}>
        {description ?? preset.description}
      </motion.p>
      {actions && (
        <motion.div {...item(3)} className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {actions}
        </motion.div>
      )}
    </section>
  );
}
