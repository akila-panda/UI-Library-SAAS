"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface StoryStep {
  /** Unique id. Passed to `onStepChange`. */
  id: string;
  /** Small line above the title, e.g. "Step 1". */
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description: React.ReactNode;
  /** Short points under the description. */
  bullets?: React.ReactNode[];
  /** Screenshot. `alt` is required. */
  image?: { src: string; alt: string; width?: number; height?: number };
  /** Custom visual shown instead of `image`. */
  visual?: React.ReactNode;
  /** Accessible name for `visual`. Without it the visual is hidden from assistive tech. */
  visualLabel?: string;
}

export interface FeaturesStickyStoryProps extends Omit<React.ComponentProps<"section">, "title"> {
  steps: StoryStep[];
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Distance from the top of the viewport where the visual sticks (px or CSS length). @default 96 */
  stickyTop?: number | string;
  /** Which side the pinned visual sits on from `lg`. @default "end" */
  visualSide?: "start" | "end";
  /** CSS aspect-ratio of the visual frame. @default "4 / 3" */
  aspectRatio?: string;
  /** Called when a different step becomes the active one. */
  onStepChange?: (id: string) => void;
}

function useDesktop() {
  const [desktop, setDesktop] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const sync = () => setDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return desktop;
}

function Visual({ step }: { step: StoryStep }) {
  if (step.image) {
    return (
      <img
        src={step.image.src}
        alt={step.image.alt}
        width={step.image.width}
        height={step.image.height}
        loading="lazy"
        decoding="async"
        className="size-full object-cover object-top"
      />
    );
  }
  return (
    <div
      role={step.visualLabel ? "img" : undefined}
      aria-label={step.visualLabel}
      aria-hidden={step.visualLabel ? undefined : true}
      className="size-full"
    >
      {step.visual}
    </div>
  );
}

const frameClass = "relative w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm";

export function FeaturesStickyStory({
  steps,
  title,
  description,
  stickyTop = 96,
  visualSide = "end",
  aspectRatio = "4 / 3",
  onStepChange,
  className,
  ...props
}: FeaturesStickyStoryProps) {
  const headingId = React.useId();
  const reducedMotion = useReducedMotion();
  const desktop = useDesktop();
  const listRef = React.useRef<HTMLOListElement>(null);
  const itemRefs = React.useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = React.useState(0);
  const onChange = React.useRef(onStepChange);
  onChange.current = onStepChange;

  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 60%"] });

  React.useEffect(() => {
    if (!desktop) return;
    const inBand = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = itemRefs.current.indexOf(e.target as HTMLLIElement);
          if (e.isIntersecting) inBand.add(i);
          else inBand.delete(i);
        }
        if (inBand.size) setActive(Math.max(...inBand));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [desktop, steps.length]);

  const lastId = React.useRef<string | undefined>(undefined);
  React.useEffect(() => {
    const id = steps[active]?.id;
    if (id && id !== lastId.current) {
      if (lastId.current !== undefined) onChange.current?.(id);
      lastId.current = id;
    }
  }, [active, steps]);

  const current = steps[Math.min(active, steps.length - 1)];
  const fade = reducedMotion ? { ...reducedTransition } : spring.gentle;

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-6xl px-6 py-16 text-foreground md:py-24", className)}
      {...props}
    >
      {(title || description) && (
        <header className="mb-12 max-w-2xl text-start">
          {title && (
            <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight md:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="mt-3 text-pretty text-base text-muted-foreground">{description}</p>}
        </header>
      )}

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <ol ref={listRef} className={cn("relative ps-8", visualSide === "start" && "lg:order-2")}>
          <div aria-hidden="true" className="absolute inset-y-0 start-0 w-px bg-border">
            {!reducedMotion && <motion.div style={{ scaleY: scrollYProgress }} className="h-full origin-top bg-primary" />}
          </div>
          {steps.map((step, i) => {
            const on = desktop ? i === active : false;
            return (
              <li
                key={step.id}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                aria-current={on ? "step" : undefined}
                className="relative flex flex-col justify-center gap-6 py-8 lg:min-h-[75dvh]"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-1/2 size-3 -translate-y-1/2 rounded-full border-2 transition-colors duration-(--duration-base)",
                    "start-[calc(-2rem-0.375rem+0.5px)]",
                    on ? "border-primary bg-primary" : "border-border bg-background",
                  )}
                />
                <motion.div
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={reducedMotion ? { ...reducedTransition } : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                  className="flex max-w-md flex-col items-start gap-3 text-start"
                >
                  {step.eyebrow && (
                    <span className="text-xs font-medium uppercase tracking-wide text-primary">{step.eyebrow}</span>
                  )}
                  <h3
                    className={cn(
                      "text-balance text-2xl font-semibold tracking-tight transition-colors duration-(--duration-base)",
                      desktop && !on && "text-muted-foreground",
                    )}
                  >
                    {step.title}
                  </h3>
                  <p className="text-pretty text-base text-muted-foreground">{step.description}</p>
                  {step.bullets && (
                    <ul className="flex flex-col gap-2 text-sm">
                      {step.bullets.map((b, bi) => (
                        <li key={bi} className="flex items-start gap-2.5">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary">
                            <path d="m5 12.5 4.5 4.5L19 7.5" />
                          </svg>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
                {!desktop && (
                  <div style={{ aspectRatio }} className={frameClass}>
                    <Visual step={step} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {desktop && current && (
          <div className={cn("self-start", visualSide === "start" && "lg:order-1")} style={{ position: "sticky", top: stickyTop }}>
            <div style={{ aspectRatio }} className={frameClass}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="absolute inset-0"
                >
                  <Visual step={current} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
