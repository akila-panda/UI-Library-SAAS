"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * `idle` (server render, no JS) and `shown` are visible; `armed` hides content that is still below the fold
 * until it scrolls into view. Rows already on screen are never hidden.
 */
function useReveal<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<RevealState>("idle");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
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
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

/** Tokens only: distance, duration, easing. Reduced motion zeroes the distance and shortens the fade. */
const revealClass =
  "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-enter) data-[reveal=armed]:translate-y-(--distance-reveal) data-[reveal=armed]:opacity-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:translate-y-0";
const delay = (n: number): React.CSSProperties => ({ transitionDelay: `calc(var(--stagger-base) * ${Math.min(n, 8)})` });

/* ───────────────────────── public types ───────────────────────── */

export interface FeatureRow {
  /** Small label above the title, e.g. "Analytics". */
  eyebrow?: string;
  title: string;
  description: string;
  /** Short supporting bullets. */
  points?: string[];
  /** Screenshot, mock UI or illustration. Give images an `alt`; mark decorative mocks `aria-hidden`. */
  visual: React.ReactNode;
  /** Link or button shown under the copy. */
  action?: React.ReactNode;
}

export interface FeaturesAlternatingRowsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** The rows, top to bottom. */
  features: FeatureRow[];
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the section heading. */
  description?: React.ReactNode;
  /** Which side the first row's copy sits on. `start` follows the document direction. @default "text" */
  startWith?: "text" | "visual";
  /** Heading level of each row title (the section title is one level above). @default 3 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

function Check() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 size-4 shrink-0 text-primary">
      <path d="m3.5 8.4 2.9 2.9 6.1-6.6" />
    </svg>
  );
}

function Row({ feature, flip, level }: { feature: FeatureRow; flip: boolean; level: number }) {
  const [ref, state] = useReveal<HTMLLIElement>();
  const Heading = `h${level}` as React.ElementType;
  return (
    <li ref={ref} data-slot="feature-row" className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      <div data-reveal={state} className={cn("flex min-w-0 flex-col items-start gap-4", revealClass, flip && "md:order-last")}>
        {feature.eyebrow ? <p className="text-sm font-medium text-primary">{feature.eyebrow}</p> : null}
        <Heading className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{feature.title}</Heading>
        <p className="text-muted-foreground text-pretty">{feature.description}</p>
        {feature.points?.length ? (
          <ul className="flex flex-col gap-2">
            {feature.points.map((point, i) => (
              <li key={point} data-reveal={state} style={delay(i + 2)} className={cn("flex items-start gap-2 text-sm", revealClass)}>
                <Check />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        ) : null}
        {feature.action ? <div className="pt-1">{feature.action}</div> : null}
      </div>
      <div
        data-reveal={state}
        data-slot="feature-visual"
        style={delay(1)}
        className={cn("min-w-0 overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-sm", revealClass)}
      >
        {feature.visual}
      </div>
    </li>
  );
}

/** Feature rows that alternate copy and visual left to right (mirrored in RTL), stacking on mobile. */
export function FeaturesAlternatingRows({ features, title, description, startWith = "text", headingLevel = 3, className, ...props }: FeaturesAlternatingRowsProps) {
  const titleId = React.useId();
  const SectionHeading = `h${Math.max(headingLevel - 1, 1)}` as React.ElementType;
  return (
    <section data-slot="features-alternating-rows" aria-labelledby={title ? titleId : undefined} className={cn("w-full px-4 py-16 sm:px-6 sm:py-24", className)} {...props}>
      <div className="mx-auto flex max-w-6xl flex-col gap-16 sm:gap-24">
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
        <ul className="flex flex-col gap-16 sm:gap-24">
          {features.map((feature, i) => (
            <Row key={feature.title} feature={feature} level={headingLevel} flip={(i % 2 === 1) !== (startWith === "visual")} />
          ))}
        </ul>
      </div>
    </section>
  );
}
