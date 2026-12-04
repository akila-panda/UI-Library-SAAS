"use client";

import * as React from "react";
import * as Accordion from "@radix-ui/react-accordion";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reduced as reducedTransition, spring } from "@/lib/motion";

export interface FaqItem {
  /** Stable key and accordion value. Defaults to `faq-<index>`. */
  id?: string;
  /** The question. Plain text or inline content. */
  question: React.ReactNode;
  /** The answer. */
  answer: React.ReactNode;
}

export interface FaqProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** `accordion`: centred heading above the list. `two-column`: sticky heading beside the list. */
  variant?: "accordion" | "two-column";
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** Two-column: content under the description, e.g. a contact link. */
  aside?: React.ReactNode;
  /** The questions. */
  items: FaqItem[];
  /** One open item at a time, or several. */
  type?: "single" | "multiple";
  /** Ids open on first render. Defaults to the first item. */
  defaultOpen?: string[];
  /** Controlled open ids. */
  value?: string[];
  /** Called with the open ids. */
  onValueChange?: (value: string[]) => void;
}

/** Reveal on scroll with tokens only: stays visible without JS, fades only under reduced motion (tokens zero the distance). */
const reveal =
  "group-data-[reveal=armed]/sec:translate-y-(--distance-reveal) group-data-[reveal=armed]/sec:opacity-0 " +
  "group-data-[reveal=seen]/sec:transition-[opacity,translate] group-data-[reveal=seen]/sec:duration-(--duration-slow) " +
  "group-data-[reveal=seen]/sec:ease-(--ease-enter)";

function Chevron() {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-(--ease-standard) group-data-[state=open]:rotate-180 motion-reduce:transition-none"
    >
      <path d="m5 8 5 5 5-5" />
    </svg>
  );
}

/**
 * Height is never animated. The answer is revealed with `clip-path` while the rows below
 * slide with a transform (layout="position"), on the same spring, so it reads as one animated height.
 */
function Row({ item, id, reduce }: { item: FaqItem; id: string; reduce: boolean }) {
  return (
    <Accordion.Item value={id} asChild>
      <motion.div
        layout={reduce ? false : "position"}
        transition={spring.snappy}
        className="border-b border-border"
      >
        <Accordion.Header className="flex">
          <Accordion.Trigger className="group flex flex-1 items-center justify-between gap-4 rounded-sm py-5 text-start text-base font-medium text-foreground transition-colors duration-(--duration-instant) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {item.question}
            <Chevron />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content>
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            transition={reduce ? reducedTransition : spring.snappy}
            className="pb-5 text-sm leading-relaxed text-pretty text-muted-foreground"
          >
            {item.answer}
          </motion.div>
        </Accordion.Content>
      </motion.div>
    </Accordion.Item>
  );
}

export function Faq({
  variant = "accordion",
  title,
  description,
  aside,
  items,
  type = "single",
  defaultOpen,
  value,
  onValueChange,
  className,
  ...props
}: FaqProps) {
  const reduce = !!useReducedMotion();
  const titleId = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const [state, setState] = React.useState<"idle" | "armed" | "seen">("idle");

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setState("seen");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ids = items.map((it, n) => it.id ?? `faq-${n}`);
  const open = defaultOpen ?? (ids[0] ? [ids[0]] : []);
  const handle = (v: string | string[]) => onValueChange?.(Array.isArray(v) ? v : v ? [v] : []);
  const rootProps =
    type === "multiple"
      ? ({ type: "multiple", defaultValue: open, value, onValueChange: handle } as const)
      : ({
          type: "single",
          collapsible: true,
          defaultValue: open[0],
          value: value ? (value[0] ?? "") : undefined,
          onValueChange: handle,
        } as const);

  const two = variant === "two-column";
  const heading = (title || description || aside) && (
    <div
      className={cn(
        "flex flex-col gap-4",
        two ? "text-start lg:sticky lg:top-24 lg:self-start" : "mx-auto mb-10 max-w-2xl items-center text-center",
        reveal,
      )}
    >
      {title && (
        <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
          {title}
        </h2>
      )}
      {description && <p className="text-base text-pretty text-muted-foreground">{description}</p>}
      {two && aside}
    </div>
  );

  return (
    <section
      ref={ref}
      data-reveal={state}
      aria-labelledby={title ? titleId : undefined}
      className={cn("group/sec w-full py-16 sm:py-24", className)}
      {...props}
    >
      <div
        className={cn(
          "mx-auto px-4 sm:px-6",
          two ? "grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16" : "max-w-3xl",
        )}
      >
        {heading}
        <div className={cn("border-t border-border", reveal)}>
          <LayoutGroup>
            <Accordion.Root {...rootProps}>
              {items.map((item, n) => (
                <Row key={ids[n]} item={item} id={ids[n]!} reduce={reduce} />
              ))}
            </Accordion.Root>
          </LayoutGroup>
        </div>
      </div>
    </section>
  );
}
