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

function Reveal<T extends React.ElementType = "div">({
  as,
  index = 0,
  className,
  children,
  ...rest
}: { as?: T; index?: number; className?: string; children?: React.ReactNode } & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">) {
  const Tag = (as ?? "div") as React.ElementType;
  const [ref, state] = useReveal<HTMLElement>();
  return (
    <Tag
      ref={ref}
      data-reveal={state}
      style={{ transitionDelay: `calc(var(--stagger-base) * ${Math.min(index, 8)})` }}
      className={cn(revealClass, className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ───────────────────────── public types ───────────────────────── */

export type AboutImage = { src: string; alt: string } | React.ReactNode;
export interface AboutStat {
  value: string;
  label: string;
}
export interface AboutValue {
  title: string;
  description: string;
  icon?: React.ReactNode;
}
export interface AboutMilestone {
  year: string;
  title: string;
  description?: string;
}
export interface AboutPerson {
  name: string;
  role: string;
  avatar?: { src: string; alt?: string } | string;
  bio?: string;
}

export interface AboutLabels {
  stats: string;
  values: string;
  milestones: string;
  team: string;
}
export const defaultAboutLabels: AboutLabels = {
  stats: "Our numbers",
  values: "What we value",
  milestones: "Our story",
  team: "The team",
};

export interface AboutPageProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  image?: AboutImage;
  stats?: AboutStat[];
  mission?: { title: string; body: React.ReactNode };
  values?: AboutValue[];
  milestones?: AboutMilestone[];
  team?: AboutPerson[];
  cta?: { title: string; description?: string; action: { label: string; href: string } };
  labels?: Partial<AboutLabels>;
  /** Heading level of the page title; sections sit one level below, items two. @default 1 */
  headingLevel?: 1 | 2;
}

const isImage = (i: AboutImage): i is { src: string; alt: string } =>
  !!i && typeof i === "object" && "src" in (i as object) && "alt" in (i as object);

function Avatar({ person }: { person: AboutPerson }) {
  const src = typeof person.avatar === "string" ? person.avatar : person.avatar?.src;
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element -- framework-agnostic block
    <img src={src} alt={typeof person.avatar === "object" ? (person.avatar.alt ?? "") : ""} loading="lazy" className="aspect-square w-full rounded-xl bg-muted object-cover" />
  ) : (
    <span aria-hidden="true" className="grid aspect-square w-full place-items-center rounded-xl bg-muted text-3xl font-semibold text-muted-foreground">
      {person.name
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join("")}
    </span>
  );
}

/* ───────────────────────── component ───────────────────────── */

export function AboutPage({
  eyebrow,
  title,
  description,
  image,
  stats = [],
  mission,
  values = [],
  milestones = [],
  team = [],
  cta,
  labels: labelOverrides,
  headingLevel = 1,
  className,
  ...props
}: AboutPageProps) {
  const labels = { ...defaultAboutLabels, ...labelOverrides };
  const H1 = `h${headingLevel}` as "h1";
  const H2 = `h${headingLevel + 1}` as "h2";
  const H3 = `h${Math.min(headingLevel + 2, 6)}` as "h3";
  const id = React.useId();
  const section = "flex flex-col gap-8";

  return (
    <div data-slot="about-page" className={cn("mx-auto flex w-full max-w-6xl flex-col gap-20 px-4 py-16 sm:px-6", className)} {...props}>
      <section data-slot="about-intro" className="grid items-center gap-10 md:grid-cols-2 md:gap-14">
        <Reveal className="flex flex-col gap-4">
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          <H1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</H1>
          {description ? <p className="text-lg text-muted-foreground text-pretty">{description}</p> : null}
        </Reveal>
        <Reveal index={1} className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted">
          {isImage(image) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image.src} alt={image.alt} className="size-full object-cover" />
          ) : image ? (
            image
          ) : (
            <div aria-hidden="true" className="size-full bg-linear-to-br from-primary/20 via-muted to-muted" />
          )}
        </Reveal>
      </section>

      {stats.length > 0 ? (
        <section aria-label={labels.stats} data-slot="about-stats">
          <Reveal as="dl" className="m-0 grid grid-cols-2 gap-6 rounded-2xl border border-border bg-card p-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse gap-1">
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="m-0 text-3xl font-semibold tabular-nums tracking-tight">{s.value}</dd>
              </div>
            ))}
          </Reveal>
        </section>
      ) : null}

      {mission ? (
        <section aria-labelledby={`${id}-mission`} data-slot="about-mission" className="mx-auto flex max-w-3xl flex-col gap-4 text-center">
          <Reveal className="flex flex-col gap-4">
            <H2 id={`${id}-mission`} className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {mission.title}
            </H2>
            <div className="text-lg text-muted-foreground text-pretty">{mission.body}</div>
          </Reveal>
        </section>
      ) : null}

      {values.length > 0 ? (
        <section aria-labelledby={`${id}-values`} data-slot="about-values" className={section}>
          <Reveal as={H2} id={`${id}-values`} className="text-2xl font-semibold tracking-tight">
            {labels.values}
          </Reveal>
          <ul className="m-0 grid list-none grid-cols-1 gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} index={i} className="flex flex-col gap-2 rounded-xl border border-border bg-card p-5 text-card-foreground">
                {v.icon ? (
                  <span aria-hidden="true" className="mb-1 grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
                    {v.icon}
                  </span>
                ) : null}
                <H3 className="text-base font-semibold">{v.title}</H3>
                <p className="text-sm text-muted-foreground text-pretty">{v.description}</p>
              </Reveal>
            ))}
          </ul>
        </section>
      ) : null}

      {milestones.length > 0 ? (
        <section aria-labelledby={`${id}-ms`} data-slot="about-milestones" className={section}>
          <Reveal as={H2} id={`${id}-ms`} className="text-2xl font-semibold tracking-tight">
            {labels.milestones}
          </Reveal>
          <ol className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {milestones.map((m, i) => (
              <Reveal as="li" key={m.year + m.title} index={i} className="grid grid-cols-[5rem_1fr] gap-4 py-5 sm:grid-cols-[8rem_1fr] sm:gap-8">
                <span className="text-lg font-semibold tabular-nums text-primary">{m.year}</span>
                <div className="flex flex-col gap-1">
                  <H3 className="text-base font-semibold">{m.title}</H3>
                  {m.description ? <p className="text-sm text-muted-foreground text-pretty">{m.description}</p> : null}
                </div>
              </Reveal>
            ))}
          </ol>
        </section>
      ) : null}

      {team.length > 0 ? (
        <section aria-labelledby={`${id}-team`} data-slot="about-team" className={section}>
          <Reveal as={H2} id={`${id}-team`} className="text-2xl font-semibold tracking-tight">
            {labels.team}
          </Reveal>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-8 p-0 md:grid-cols-3 lg:grid-cols-4">
            {team.map((p, i) => (
              <Reveal as="li" key={p.name} index={i % 4} className="flex flex-col gap-3">
                <Avatar person={p} />
                <div className="flex flex-col gap-0.5">
                  <H3 className="text-base font-semibold">{p.name}</H3>
                  <p className="text-sm text-muted-foreground">{p.role}</p>
                  {p.bio ? <p className="mt-1 text-sm text-muted-foreground text-pretty">{p.bio}</p> : null}
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
      ) : null}

      {cta ? (
        <Reveal as="section" aria-labelledby={`${id}-cta`} data-slot="about-cta" className="flex flex-col items-center gap-4 rounded-2xl bg-muted/60 px-6 py-12 text-center">
          <H2 id={`${id}-cta`} className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {cta.title}
          </H2>
          {cta.description ? <p className="max-w-xl text-muted-foreground text-pretty">{cta.description}</p> : null}
          <a
            href={cta.action.href}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {cta.action.label}
            <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
              →
            </span>
          </a>
        </Reveal>
      ) : null}
    </div>
  );
}

export default AboutPage;
