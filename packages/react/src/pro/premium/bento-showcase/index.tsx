"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export type BentoSize = "sm" | "md" | "wide" | "lg" | "tall";

export interface BentoItem {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Small line above the title. */
  eyebrow?: React.ReactNode;
  /** Pill in the corner, e.g. "New". */
  badge?: React.ReactNode;
  /** `sm`: 2 of 6 columns. `md`: 3. `wide`: 4. `lg`: 4 columns, 2 rows. `tall`: 2 columns, 2 rows. @default "md" */
  size?: BentoSize;
  /** Custom visual. Hidden from assistive tech unless `visualLabel` is set. */
  visual?: React.ReactNode;
  visualLabel?: string;
  /** Screenshot shown instead of `visual`. `alt` is required. */
  image?: { src: string; alt: string; width?: number; height?: number };
  /** Makes the whole tile a link. */
  href?: string;
}

export interface BentoShowcaseProps extends Omit<React.ComponentProps<"section">, "title"> {
  items: BentoItem[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Button or link under the header. */
  action?: React.ReactNode;
}

const span: Record<BentoSize, string> = {
  sm: "lg:col-span-2",
  md: "lg:col-span-3",
  wide: "sm:col-span-2 lg:col-span-4",
  lg: "sm:col-span-2 lg:col-span-4 lg:row-span-2",
  tall: "lg:col-span-2 lg:row-span-2",
};

function Tile({ item, index }: { item: BentoItem; index: number }) {
  const reducedMotion = useReducedMotion();
  const size = item.size ?? "md";
  const title = item.href ? (
    <a
      href={item.href}
      className="rounded-sm outline-none after:absolute after:inset-0 after:z-10 after:content-['']"
    >
      {item.title}
    </a>
  ) : (
    item.title
  );

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reducedMotion || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <motion.article
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={
        reducedMotion ? { ...reducedTransition } : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }
      }
      onPointerMove={onPointerMove}
      className={cn(
        "group relative isolate flex min-h-56 flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-xs transition-colors duration-(--duration-base) hover:border-primary/40 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
        span[size],
      )}
    >
      {!reducedMotion && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-(--duration-base) group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(16rem circle at var(--mx, 50%) var(--my, 0%), color-mix(in oklab, var(--primary) 12%, transparent), transparent 70%)",
          }}
        />
      )}
      <div className="flex flex-col gap-1.5 p-6 text-start">
        <div className="flex items-start justify-between gap-3">
          {item.eyebrow && <span className="text-xs font-medium uppercase tracking-wide text-primary">{item.eyebrow}</span>}
          {item.badge && (
            <span className="ms-auto rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">{item.badge}</span>
          )}
        </div>
        <h3 className="text-balance text-lg font-semibold tracking-tight">{title}</h3>
        {item.description && <p className="text-pretty text-sm text-muted-foreground">{item.description}</p>}
      </div>
      {(item.image || item.visual) && (
        <div className="relative min-h-32 flex-1 overflow-hidden">
          {item.image ? (
            <img
              src={item.image.src}
              alt={item.image.alt}
              width={item.image.width}
              height={item.image.height}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 size-full object-cover object-top"
            />
          ) : (
            <div
              role={item.visualLabel ? "img" : undefined}
              aria-label={item.visualLabel}
              aria-hidden={item.visualLabel ? undefined : true}
              className="absolute inset-0"
            >
              {item.visual}
            </div>
          )}
        </div>
      )}
    </motion.article>
  );
}

export function BentoShowcase({ items, title, description, action, className, ...props }: BentoShowcaseProps) {
  const headingId = React.useId();
  const reducedMotion = useReducedMotion();
  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-6xl px-6 py-16 text-foreground md:py-24", className)}
      {...props}
    >
      {(title || description || action) && (
        <motion.header
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={reducedMotion ? { ...reducedTransition } : spring.gentle}
          className="mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 text-center"
        >
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-5xl">
              {title}
            </h2>
          )}
          {description && <p className="text-pretty text-base text-muted-foreground md:text-lg">{description}</p>}
          {action}
        </motion.header>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:auto-rows-[minmax(13rem,auto)]">
        {items.map((item, i) => (
          <Tile key={item.id} item={item} index={i} />
        ))}
      </div>
    </section>
  );
}
