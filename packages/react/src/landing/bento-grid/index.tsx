"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Transition } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

const surface = {
  default: "bg-card border border-border",
  glass: "bg-card/40 backdrop-blur-sm border border-border/60",
  outline: "bg-transparent border border-border",
} as const;

const colSpans = { 1: "", 2: "sm:col-span-2", 3: "sm:col-span-2 lg:col-span-3" } as const;
const rowSpans = { 1: "", 2: "sm:row-span-2" } as const;

type Variant = keyof typeof surface;

const VariantContext = React.createContext<Variant>("default");
const IndexContext = React.createContext(0);

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Default surface style for every card. */
  variant?: Variant;
}

export function BentoGrid({ variant = "default", className, children, ...props }: BentoGridProps) {
  return (
    <VariantContext.Provider value={variant}>
      <div
        className={cn("grid auto-rows-[minmax(14rem,auto)] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3", className)}
        {...props}
      >
        {React.Children.toArray(children).map((child, i) => (
          <IndexContext.Provider key={i} value={i}>
            {child}
          </IndexContext.Provider>
        ))}
      </div>
    </VariantContext.Provider>
  );
}

export interface BentoCardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Card heading. */
  title: string;
  /** Supporting text. */
  description: string;
  /** Icon shown above the title. */
  icon?: React.ReactNode;
  /** Decorative layer behind the content. Scales on hover. */
  background?: React.ReactNode;
  /** When set, the whole card renders as a link. */
  href?: string;
  /** Link label shown on hover/focus. */
  cta?: string;
  /** Columns spanned (tablet and up). */
  colSpan?: 1 | 2 | 3;
  /** Rows spanned (tablet and up). */
  rowSpan?: 1 | 2;
  /** Surface style. Overrides the grid's variant. */
  variant?: Variant;
}

export function BentoCard({
  title,
  description,
  icon,
  background,
  href,
  cta = "Learn more",
  colSpan = 1,
  rowSpan = 1,
  variant,
  className,
  ...props
}: BentoCardProps) {
  const gridVariant = React.useContext(VariantContext);
  const index = React.useContext(IndexContext);
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const hidden = prefersReduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  const transition: Transition = prefersReduced
    ? { duration: reduced.duration, ease: reduced.ease }
    : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base };

  const Inner = (href ? "a" : "div") as React.ElementType;

  return (
    <motion.div
      data-bento-card
      className={cn("min-h-56", colSpans[colSpan], rowSpans[rowSpan])}
      initial={mounted ? hidden : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={transition}
    >
      <Inner
        href={href}
        className={cn(
          "group relative flex h-full flex-col justify-end overflow-hidden rounded-[var(--radius)] p-6",
          "transition-[translate,box-shadow] duration-(--duration-base) ease-(--ease-standard)",
          "hover:-translate-y-1 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          surface[variant ?? gridVariant],
          className,
        )}
        {...props}
      >
        {background && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-transform duration-(--duration-slow) ease-(--ease-standard) group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          >
            {background}
          </div>
        )}
        <div className="relative z-10 flex flex-col gap-2">
          {icon && <span className="mb-2 inline-flex size-6 items-center text-primary [&>svg]:size-6">{icon}</span>}
          <h3 className="text-lg font-medium text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{description}</p>
          {href && (
            <span
              className={cn(
                "mt-2 inline-flex items-center gap-1 text-sm font-medium text-primary [--dx:-0.5rem] rtl:[--dx:0.5rem]",
                "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-standard) motion-reduce:transition-opacity",
                "[@media(hover:hover)]:translate-x-(--dx) [@media(hover:hover)]:opacity-0 motion-reduce:[@media(hover:hover)]:translate-x-0",
                "[@media(hover:hover)]:group-hover:translate-x-0 [@media(hover:hover)]:group-hover:opacity-100",
                "group-focus-visible:translate-x-0 group-focus-visible:opacity-100",
              )}
            >
              {cta}
              <span aria-hidden="true" className="inline-block rtl:rotate-180">→</span>
            </span>
          )}
        </div>
      </Inner>
    </motion.div>
  );
}
