"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export interface QuoteItem {
  quote: string;
  name: string;
  role?: string;
  company?: string;
  /** Photo URL. Initials are shown when omitted. */
  avatar?: string;
  /** Company logo or mark (decorative). */
  logo?: React.ReactNode;
}

export interface TestimonialsQuoteCarouselProps extends Omit<React.ComponentProps<"section">, "title" | "onChange"> {
  title?: React.ReactNode;
  items: QuoteItem[];
  /** Controlled slide index. */
  index?: number;
  /** @default 0 */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Advance automatically. Off by default. @default false */
  autoPlay?: boolean;
  /** Seconds each quote stays when `autoPlay` is on. @default 6 */
  interval?: number;
  /** Wrap from the last to the first. @default true */
  loop?: boolean;
  /** Accessible name of the carousel. @default "Customer testimonials" */
  label?: string;
  labels?: Partial<{ previous: string; next: string; goTo: string; pause: string; play: string; slide: string }>;
}

const defaults = {
  previous: "Previous testimonial",
  next: "Next testimonial",
  goTo: "Go to testimonial {n}",
  pause: "Pause automatic rotation",
  play: "Start automatic rotation",
  slide: "{n} of {total}",
};
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function TestimonialsQuoteCarousel({
  title,
  items,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  autoPlay = false,
  interval = 6,
  loop = true,
  label = "Customer testimonials",
  labels: labelsProp,
  className,
  ...props
}: TestimonialsQuoteCarouselProps) {
  const l = { ...defaults, ...labelsProp };
  const reduced = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const inView = useInView(rootRef, { amount: 0.3 });
  const [inner, setInner] = React.useState(defaultIndex);
  const index = Math.min(indexProp ?? inner, items.length - 1);
  const [dir, setDir] = React.useState<1 | -1>(1);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [hold, setHold] = React.useState(false);
  const [userPaused, setUserPaused] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);
  const rotating = autoPlay && !reduced;
  const running = rotating && inView && tabVisible && !hold && !userPaused;
  const item = items[index];

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    if (rootRef.current) setRtl(getComputedStyle(rootRef.current).direction === "rtl");
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const go = React.useCallback(
    (to: number) => {
      const n = items.length;
      let next = to;
      if (loop) next = (to + n) % n;
      else next = Math.min(Math.max(to, 0), n - 1);
      if (next === index) return;
      setDir(to > index ? 1 : -1);
      if (indexProp === undefined) setInner(next);
      onIndexChange?.(next);
    },
    [index, items.length, loop, indexProp, onIndexChange],
  );

  React.useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1), interval * 1000);
    return () => window.clearTimeout(t);
  }, [running, index, interval, go]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const next = rtl ? "ArrowLeft" : "ArrowRight";
    const prev = rtl ? "ArrowRight" : "ArrowLeft";
    if (e.key === next) go(index + 1);
    else if (e.key === prev) go(index - 1);
    else return;
    e.preventDefault();
  };

  const offset = distance.reveal * 2 * (rtl ? -1 : 1);
  const variants = reduced
    ? { enter: { opacity: 0 }, center: { opacity: 1, transition: reducedTransition }, exit: { opacity: 0, transition: reducedTransition } }
    : {
        enter: (d: number) => ({ opacity: 0, x: d * offset }),
        center: { opacity: 1, x: 0, transition: { x: spring.gentle, opacity: { duration: duration.base, ease: ease.enter } } },
        exit: (d: number) => ({ opacity: 0, x: -d * offset, transition: { duration: duration.fast, ease: ease.exit } }),
      };

  const arrow = "grid size-11 place-items-center rounded-full border border-border bg-background transition-colors duration-(--duration-instant) hover:bg-muted disabled:pointer-events-none disabled:opacity-40";

  return (
    <section
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
      className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)}
      {...props}
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
        {title ? <h2 className="text-balance text-sm font-medium uppercase tracking-widest text-muted-foreground">{title}</h2> : null}

        <div className="min-h-64 w-full sm:min-h-56" aria-live={running ? "off" : "polite"} aria-atomic="true">
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.figure
              key={index}
              custom={dir}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              role="group"
              aria-roledescription="slide"
              aria-label={l.slide.replace("{n}", String(index + 1)).replace("{total}", String(items.length))}
              className="flex flex-col items-center gap-6"
            >
              {item.logo ? <div aria-hidden="true" className="text-muted-foreground">{item.logo}</div> : null}
              <blockquote>
                <p className="text-balance text-2xl font-medium leading-snug tracking-tight sm:text-3xl">“{item.quote}”</p>
              </blockquote>
              <figcaption className="flex items-center gap-3 text-start">
                <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-muted text-sm font-medium">
                  {item.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.avatar} alt="" className="size-full object-cover" />
                  ) : (
                    initials(item.name)
                  )}
                </span>
                <span className="text-sm">
                  <span className="block font-medium">{item.name}</span>
                  {item.role || item.company ? <span className="block text-muted-foreground">{[item.role, item.company].filter(Boolean).join(", ")}</span> : null}
                </span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-4">
          <button type="button" aria-label={l.previous} disabled={!loop && index === 0} onClick={() => go(index - 1)} className={cn(arrow, focus)}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 3L5 8l5 5" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            {items.map((it, i) => (
              <button
                key={it.name + i}
                type="button"
                aria-label={l.goTo.replace("{n}", String(i + 1))}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className={cn("grid size-6 place-items-center rounded-full", focus)}
              >
                <span aria-hidden="true" className={cn("block h-2 rounded-full transition-[width,background-color] duration-(--duration-base) ease-(--ease-standard)", i === index ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30")} />
              </button>
            ))}
          </div>
          <button type="button" aria-label={l.next} disabled={!loop && index === items.length - 1} onClick={() => go(index + 1)} className={cn(arrow, focus)}>
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3l5 5-5 5" />
            </svg>
          </button>
          {rotating ? (
            <button type="button" aria-pressed={userPaused} aria-label={userPaused ? l.play : l.pause} onClick={() => setUserPaused((p) => !p)} className={cn(arrow, focus)}>
              <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
                {userPaused ? <path d="M5 3l8 5-8 5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}
              </svg>
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
