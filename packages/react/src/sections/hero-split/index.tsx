"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";
import { BorderBeam } from "@/components/ui/border-beam";
import { GradientText } from "@/components/ui/gradient-text";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroSplitAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroSplitImage {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface HeroSplitDashboard {
  /** Accessible description of the mock (it is presentational). */
  label?: string;
  /** Small title in the mock's top bar. */
  title?: string;
  stats: { label: string; value: string; delta?: string }[];
  /** Bar heights, 0–100. */
  bars: number[];
  barsLabel?: string;
  rows?: { name: string; value: string }[];
}

export interface HeroSplitProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Visual on the end side: a photo or a built-in dashboard mock. @default "image" */
  variant?: "image" | "dashboard";
  /** Small pill above the headline. */
  eyebrow?: React.ReactNode;
  /** Headline start. Renders inside the single `h1`. */
  title: React.ReactNode;
  /** Words shown with the gradient fill, after `title`. */
  highlight?: string;
  /** Headline end, after the highlight. */
  titleEnd?: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroSplitAction;
  secondaryAction?: HeroSplitAction;
  /** Used when `variant="image"`. */
  image?: HeroSplitImage;
  /** Used when `variant="dashboard"`. Falls back to a sample. */
  dashboard?: HeroSplitDashboard;
  /** Put the visual on the start side instead of the end side. @default false */
  reverse?: boolean;
  /** Props for the Border Beam around the visual. */
  beamProps?: Omit<React.ComponentProps<typeof BorderBeam>, "children">;
  /** Props for the highlighted words. */
  gradientProps?: Omit<React.ComponentProps<typeof GradientText>, "children">;
  /** Slot below the actions (e.g. a trust line). */
  children?: React.ReactNode;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";

const sampleDashboard: HeroSplitDashboard = {
  label: "Product dashboard preview",
  title: "Overview",
  stats: [
    { label: "Revenue", value: "$48.2k", delta: "+12%" },
    { label: "Active", value: "3,914", delta: "+4%" },
    { label: "Churn", value: "1.8%", delta: "-0.3%" },
  ],
  bars: [38, 52, 44, 61, 57, 72, 66, 80, 74, 88, 82, 96],
  barsLabel: "Last 12 weeks",
};

const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;

function ActionButton({ action, variant }: { action: HeroSplitAction; variant: "solid" | "outline" }) {
  const { label, href, target, rel, onClick } = action;
  if (href) {
    return (
      <MagneticButton asChild variant={variant} size="lg">
        <a href={href} target={target} rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)} onClick={onClick}>
          {label}
        </a>
      </MagneticButton>
    );
  }
  return (
    <MagneticButton variant={variant} size="lg" onClick={onClick}>
      {label}
    </MagneticButton>
  );
}

function DashboardMock({ data }: { data: HeroSplitDashboard }) {
  return (
    <div role="img" aria-label={data.label ?? "Product dashboard preview"} className="select-none bg-card text-card-foreground">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        {data.title ? <span className="ms-3 text-xs text-muted-foreground">{data.title}</span> : null}
      </div>
      <div className="grid gap-4 p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-3">
          {data.stats.slice(0, 3).map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-background/50 p-3">
              <p className="truncate text-xs text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight sm:text-xl">{s.value}</p>
              {s.delta ? <p className="text-xs tabular-nums text-primary">{s.delta}</p> : null}
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-border bg-background/50 p-3">
          {data.barsLabel ? <p className="text-xs text-muted-foreground">{data.barsLabel}</p> : null}
          <div className="mt-3 flex h-32 items-end gap-1.5 sm:h-40">
            {data.bars.map((v, i) => (
              <div
                key={i}
                style={{ ...step(i), height: `${Math.max(4, Math.min(100, v))}%` }}
                className={cn(
                  "flex-1 rounded-sm bg-primary/35 animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-slow) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]",
                  i === data.bars.length - 1 && "bg-primary",
                )}
              />
            ))}
          </div>
        </div>
        {data.rows?.length ? (
          <ul className="grid gap-2 text-xs">
            {data.rows.slice(0, 3).map((r) => (
              <li key={r.name} className="flex items-center justify-between rounded-md bg-muted/60 px-3 py-2">
                <span className="text-muted-foreground">{r.name}</span>
                <span className="tabular-nums">{r.value}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

export function HeroSplit({
  variant = "image",
  eyebrow,
  title,
  highlight,
  titleEnd,
  description,
  primaryAction,
  secondaryAction,
  image,
  dashboard,
  reverse = false,
  beamProps,
  gradientProps,
  className,
  children,
  ...props
}: HeroSplitProps) {
  return (
    <section className={cn("relative w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div className={cn("flex flex-col items-start gap-6", reverse && "lg:order-last")}>
          {eyebrow ? (
            <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground")}>
              {eyebrow}
            </div>
          ) : null}
          <h1 style={step(1)} className={cn(enter, "text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl")}>
            {title}
            {highlight ? (
              <>
                {" "}
                <GradientText {...gradientProps}>{highlight}</GradientText>
              </>
            ) : null}
            {titleEnd ? <> {titleEnd}</> : null}
          </h1>
          {description ? (
            <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}
          {primaryAction || secondaryAction ? (
            <div style={step(3)} className={cn(enter, "flex flex-wrap gap-3 pt-2")}>
              {primaryAction ? <ActionButton action={primaryAction} variant="solid" /> : null}
              {secondaryAction ? <ActionButton action={secondaryAction} variant="outline" /> : null}
            </div>
          ) : null}
          {children ? (
            <div style={step(4)} className={enter}>
              {children}
            </div>
          ) : null}
        </div>

        <div
          style={step(2)}
          className={cn(
            enter,
            "relative overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-xl shadow-foreground/5",
            reverse && "lg:order-first",
          )}
        >
          {variant === "image" ? (
            image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                fetchPriority="high"
                decoding="async"
                className="aspect-[4/3] size-full object-cover"
              />
            ) : (
              <div aria-hidden="true" className="aspect-[4/3] w-full bg-muted" />
            )
          ) : (
            <DashboardMock data={dashboard ?? sampleDashboard} />
          )}
          <BorderBeam {...beamProps} />
        </div>
      </div>
    </section>
  );
}
