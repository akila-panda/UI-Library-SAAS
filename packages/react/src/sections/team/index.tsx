"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, stagger } from "@/lib/motion";
import { Marquee } from "@/components/ui/marquee";

export interface TeamSocial {
  /** Accessible name of the destination, e.g. "LinkedIn". */
  label: string;
  href: string;
  /** Icon. Falls back to the label's first letter. */
  icon?: React.ReactNode;
}

export interface TeamMember {
  name: string;
  role: string;
  /** Photo URL. Falls back to tinted initials. */
  image?: string;
  /** Short bio shown under the role. */
  bio?: string;
  socials?: TeamSocial[];
}

export interface TeamProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** `grid` is a responsive grid; `carousel` is an auto-scrolling Marquee row. */
  variant?: "grid" | "carousel";
  members: TeamMember[];
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** Columns from the `lg` breakpoint in the `grid` variant. */
  columns?: 3 | 4;
  /** Passed to `Marquee` in the `carousel` variant. */
  marqueeProps?: Omit<React.ComponentProps<typeof Marquee>, "children">;
}

const tints = ["bg-chart-1/15", "bg-chart-2/15", "bg-chart-3/15", "bg-chart-4/15", "bg-chart-5/15"] as const;
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => Array.from(p)[0])
    .join("")
    .toUpperCase();

function MemberCard({ member, index, className }: { member: TeamMember; index: number; className?: string }) {
  const { name, role, image, bio, socials = [] } = member;
  return (
    <div data-slot="team-member" className={cn("group flex min-w-0 flex-col gap-3", className)}>
      <div className="relative aspect-square overflow-hidden rounded-[var(--radius)] border border-border bg-muted">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={name} loading="lazy" className="size-full object-cover" />
        ) : (
          <div aria-hidden className={cn("grid size-full place-items-center text-4xl font-semibold text-foreground/70", tints[index % tints.length])}>
            {initials(name)}
          </div>
        )}
        {socials.length > 0 && (
          <ul
            aria-label={`${name} links`}
            className={cn(
              "absolute inset-x-3 bottom-3 m-0 flex list-none justify-center gap-2 p-0",
              // Always visible on touch; revealed on hover or keyboard focus with a fine pointer.
              "[@media(hover:hover)]:translate-y-(--distance-reveal) [@media(hover:hover)]:opacity-0",
              "transition-[opacity,transform] duration-(--duration-base) ease-(--ease-enter)",
              "group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100",
            )}
          >
            {socials.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  aria-label={`${name} on ${s.label}`}
                  className="grid size-9 place-items-center rounded-full border border-border bg-background/85 text-foreground backdrop-blur-sm transition-colors duration-(--duration-instant) hover:bg-background focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <span aria-hidden className="grid size-4 place-items-center text-xs font-medium">
                    {s.icon ?? Array.from(s.label)[0]}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-base font-semibold text-foreground">{name}</h3>
        <p className="text-sm text-muted-foreground">{role}</p>
        {bio && <p className="mt-2 text-sm text-muted-foreground">{bio}</p>}
      </div>
    </div>
  );
}

const colsClass = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as const;

export function Team({
  variant = "grid",
  members,
  title,
  description,
  columns = 4,
  marqueeProps,
  className,
  ...props
}: TeamProps) {
  const reduced = useReducedMotion();
  const headingId = React.useId();

  return (
    <section
      data-slot="team"
      data-variant={variant}
      aria-labelledby={title ? headingId : undefined}
      className={cn("w-full py-16 sm:py-24", className)}
      {...props}
    >
      <div className="mx-auto w-full max-w-6xl px-6">
        {(title || description) && (
          <header className="mx-auto mb-12 max-w-2xl text-center">
            {title && (
              <h2 id={headingId} className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && <p className="mt-3 text-pretty text-muted-foreground">{description}</p>}
          </header>
        )}

        {variant === "grid" ? (
          <ul className={cn("m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 min-[30rem]:grid-cols-2 md:grid-cols-3", colsClass[columns])}>
            {members.map((m, i) => (
              <motion.li
                key={`${m.name}-${i}`}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: reduced ? duration.fast : duration.slow,
                  ease: reduced ? ease.standard : ease.enter,
                  delay: reduced ? 0 : Math.min(i, stagger.maxItems) * stagger.base,
                }}
              >
                <MemberCard member={m} index={i} />
              </motion.li>
            ))}
          </ul>
        ) : (
          <Marquee {...marqueeProps}>
            {members.map((m, i) => (
              <MemberCard key={`${m.name}-${i}`} member={m} index={i} className="w-60 flex-none" />
            ))}
          </Marquee>
        )}
      </div>
    </section>
  );
}
