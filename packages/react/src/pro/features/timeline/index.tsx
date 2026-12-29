"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * `idle` (server render, no JS) and `shown` look finished; `armed` is the not-yet-reached state for items
 * below the fold. Items already on screen are never put back to the start.
 */
function useReached<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<RevealState>("idle");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.65) {
      setState("shown");
      return;
    }
    setState("armed");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -35% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

const revealClass =
  "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-enter) data-[reveal=armed]:translate-y-(--distance-reveal) data-[reveal=armed]:opacity-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:translate-y-0";

/* ───────────────────────── public types ───────────────────────── */

export interface TimelineItem {
  title: string;
  description: string;
  /** Short label above the title, e.g. "Step 1" or "Q3". */
  meta?: string;
  /** Marker icon. Defaults to the step number. */
  icon?: React.ReactNode;
  /** Optional card, screenshot or mock shown under the text. */
  visual?: React.ReactNode;
}

export interface FeaturesTimelineProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Steps or capabilities, top to bottom. */
  items: TimelineItem[];
  /** `side` keeps every item on one side of the line; `alternate` zig-zags around a centre line from `md`. @default "side" */
  layout?: "side" | "alternate";
  /** Show the step number in the marker when an item has no `icon`. @default true */
  numbered?: boolean;
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the section heading. */
  description?: React.ReactNode;
  /** Heading level of each item title (the section title is one level above). @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

function Item({ item, index, last, layout, numbered, level }: { item: TimelineItem; index: number; last: boolean; layout: "side" | "alternate"; numbered: boolean; level: number }) {
  const [ref, state] = useReached<HTMLLIElement>();
  const Heading = `h${level}` as React.ElementType;
  const active = state !== "armed";
  const alternate = layout === "alternate";
  const onEnd = alternate && index % 2 === 0; // copy sits before the line on md+ (mirrored in RTL)

  return (
    <li
      ref={ref}
      data-slot="timeline-item"
      data-active={active}
      className={cn("grid grid-cols-[auto_1fr] gap-x-4 sm:gap-x-6", alternate && "md:grid-cols-[1fr_auto_1fr] md:gap-x-10")}
    >
      <div className={cn("relative flex flex-col items-center", alternate && "md:col-start-2 md:row-start-1")}>
        <span
          data-active={active}
          className="relative isolate grid size-9 shrink-0 place-items-center rounded-full border border-border bg-card text-sm font-medium tabular-nums text-muted-foreground transition-colors duration-(--duration-base) ease-(--ease-enter) data-[active=true]:border-primary data-[active=true]:text-primary-foreground motion-reduce:duration-(--duration-fast) [&_svg]:size-4"
        >
          <span
            aria-hidden="true"
            data-active={active}
            className="absolute inset-0 -z-10 scale-50 rounded-full bg-primary opacity-0 transition-[opacity,scale] duration-(--duration-base) ease-(--ease-enter) data-[active=true]:scale-100 data-[active=true]:opacity-100 motion-reduce:scale-100 motion-reduce:opacity-100 motion-reduce:duration-(--duration-fast)"
          />
          <span aria-hidden="true" className="grid place-items-center">
            {item.icon ?? (numbered ? index + 1 : <span className="size-1.5 rounded-full bg-current" />)}
          </span>
        </span>
        {last ? null : (
          <span aria-hidden="true" className="relative mt-2 w-px flex-1 bg-border">
            <span
              data-active={active}
              className="absolute inset-0 origin-top scale-y-0 bg-primary transition-transform duration-(--duration-slow) ease-(--ease-enter) data-[active=true]:scale-y-100 motion-reduce:scale-y-100 motion-reduce:duration-(--duration-fast)"
            />
          </span>
        )}
      </div>

      <div
        data-reveal={state}
        className={cn(
          "flex min-w-0 flex-col items-start gap-2",
          last ? "pb-0" : "pb-10 md:pb-14",
          alternate && (onEnd ? "md:col-start-1 md:row-start-1 md:items-end md:text-end" : "md:col-start-3 md:row-start-1"),
          revealClass,
        )}
      >
        {item.meta ? <p className="text-sm font-medium tabular-nums text-primary">{item.meta}</p> : null}
        <Heading className="text-xl font-semibold tracking-tight text-balance">{item.title}</Heading>
        <p className="max-w-prose text-muted-foreground text-pretty">{item.description}</p>
        {item.visual ? <div className="mt-2 w-full max-w-md overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm">{item.visual}</div> : null}
      </div>
    </li>
  );
}

/** Vertical timeline of steps or capabilities. The line fills down to each marker as it is reached. */
export function FeaturesTimeline({ items, layout = "side", numbered = true, title, description, headingLevel = 3, className, ...props }: FeaturesTimelineProps) {
  const titleId = React.useId();
  const SectionHeading = `h${Math.max(headingLevel - 1, 1)}` as React.ElementType;
  return (
    <section data-slot="features-timeline" data-layout={layout} aria-labelledby={title ? titleId : undefined} className={cn("w-full px-4 py-16 sm:px-6 sm:py-24", className)} {...props}>
      <div className="mx-auto flex max-w-4xl flex-col gap-14">
        {title || description ? (
          <header className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            {title ? (
              <SectionHeading id={titleId} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {title}
              </SectionHeading>
            ) : null}
            {description ? <p className="text-muted-foreground text-pretty">{description}</p> : null}
          </header>
        ) : null}
        <ol className="flex flex-col">
          {items.map((item, i) => (
            <Item key={item.title} item={item} index={i} last={i === items.length - 1} layout={layout} numbered={numbered} level={headingLevel} />
          ))}
        </ol>
      </div>
    </section>
  );
}
