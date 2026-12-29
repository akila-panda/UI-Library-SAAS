"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** `idle` (server, no JS) and `shown` look finished; `armed` is the not-yet-reached state for content below the fold. */
function useReveal<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<RevealState>("idle");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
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
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

const revealClass =
  "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-enter) data-[reveal=armed]:translate-y-(--distance-reveal) data-[reveal=armed]:opacity-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:translate-y-0";
const delay = (n: number): React.CSSProperties => ({ transitionDelay: `calc(var(--stagger-base) * ${Math.min(n, 8)})` });

/* ───────────────────────── public types ───────────────────────── */

export interface SecurityBadge {
  name: string;
  description?: string;
  status?: "certified" | "in-progress";
  icon?: React.ReactNode;
  href?: string;
}
export interface SecurityPractice {
  title: string;
  description: string;
  icon?: React.ReactNode;
}
export interface SecurityFact {
  label: string;
  value: React.ReactNode;
}

export interface SecurityTrustLabels {
  certified: string;
  inProgress: string;
  compliance: string;
  practices: string;
  facts: string;
}
export const defaultSecurityTrustLabels: SecurityTrustLabels = {
  certified: "Certified",
  inProgress: "In progress",
  compliance: "Compliance",
  practices: "How we protect your data",
  facts: "At a glance",
};

export interface SecurityTrustProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  badges?: SecurityBadge[];
  practices: SecurityPractice[];
  facts?: SecurityFact[];
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: { label: string; href: string };
  /** Small print under the section, e.g. the date of the last audit. */
  note?: React.ReactNode;
  labels?: Partial<SecurityTrustLabels>;
  /** Heading level of the title; group headings sit one level below. @default 2 */
  headingLevel?: 2 | 3 | 4 | 5;
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function Reveal({ index, className, children, as: Tag = "li" }: { index: number; className?: string; children: React.ReactNode; as?: "li" | "div" }) {
  const [ref, state] = useReveal<HTMLElement>();
  return (
    <Tag ref={ref as never} data-reveal={state} style={delay(index)} className={cn(revealClass, className)}>
      {children}
    </Tag>
  );
}

/* ───────────────────────── component ───────────────────────── */

export function SecurityTrust({
  badges = [],
  practices,
  facts = [],
  eyebrow,
  title,
  description,
  action,
  note,
  labels: labelOverrides,
  headingLevel = 2,
  className,
  ...props
}: SecurityTrustProps) {
  const labels = { ...defaultSecurityTrustLabels, ...labelOverrides };
  const Heading = `h${headingLevel}` as "h2";
  const Sub = `h${Math.min(headingLevel + 1, 6)}` as "h3";
  const Item = `h${Math.min(headingLevel + 2, 6)}` as "h4";
  const id = React.useId();
  const [headRef, headState] = useReveal<HTMLElement>();

  return (
    <section
      data-slot="security-trust"
      aria-labelledby={title ? `${id}-title` : undefined}
      className={cn("mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-16 sm:px-6", className)}
      {...props}
    >
      {title || description || eyebrow ? (
        <header ref={headRef} data-reveal={headState} className={cn("flex max-w-2xl flex-col gap-3", revealClass)}>
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          {title ? (
            <Heading id={`${id}-title`} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {title}
            </Heading>
          ) : null}
          {description ? <p className="text-muted-foreground text-pretty">{description}</p> : null}
          {action ? (
            <a href={action.href} className="mt-2 w-fit rounded text-sm font-medium text-foreground underline underline-offset-4 transition-colors duration-(--duration-fast) hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {action.label} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>
            </a>
          ) : null}
        </header>
      ) : null}

      {badges.length > 0 ? (
        <div className="flex flex-col gap-4">
          <Sub className="text-sm font-medium text-muted-foreground">{labels.compliance}</Sub>
          <ul data-slot="security-badges" className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {badges.map((b, i) => {
              const status = b.status ?? "certified";
              const inner = (
                <>
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                    {b.icon ?? <ShieldIcon className="size-5" />}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5 text-start">
                    <span className="text-sm font-semibold">{b.name}</span>
                    {b.description ? <span className="text-xs text-muted-foreground">{b.description}</span> : null}
                    <span data-slot="security-status" data-status={status} className="mt-1 text-xs font-medium text-muted-foreground">
                      {status === "certified" ? <span aria-hidden="true">✓ </span> : <span aria-hidden="true">◦ </span>}
                      {status === "certified" ? labels.certified : labels.inProgress}
                    </span>
                  </span>
                </>
              );
              const cls = "flex h-full items-start gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground";
              return (
                <Reveal key={b.name} index={i}>
                  {b.href ? (
                    <a href={b.href} className={cn(cls, "transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
                      {inner}
                    </a>
                  ) : (
                    <div className={cls}>{inner}</div>
                  )}
                </Reveal>
              );
            })}
          </ul>
        </div>
      ) : null}

      <div className="flex flex-col gap-4">
        <Sub className="text-sm font-medium text-muted-foreground">{labels.practices}</Sub>
        <ul data-slot="security-practices" className="m-0 grid list-none grid-cols-1 gap-x-8 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {practices.map((p, i) => (
            <Reveal key={p.title} index={i} className="flex flex-col gap-2">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-lg border border-border bg-background text-foreground">
                {p.icon ?? <ShieldIcon className="size-4" />}
              </span>
              <Item className="mt-1 text-base font-semibold">{p.title}</Item>
              <p className="text-sm text-muted-foreground text-pretty">{p.description}</p>
            </Reveal>
          ))}
        </ul>
      </div>

      {facts.length > 0 ? (
        <Reveal as="div" index={0} className="rounded-xl border border-border bg-muted/40 p-6">
          <Sub className="sr-only">{labels.facts}</Sub>
          <dl data-slot="security-facts" className="m-0 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.label} className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">{f.label}</dt>
                <dd className="m-0 text-xl font-semibold tabular-nums tracking-tight">{f.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      ) : null}

      {note ? <p className="text-xs text-muted-foreground">{note}</p> : null}
    </section>
  );
}

export default SecurityTrust;
