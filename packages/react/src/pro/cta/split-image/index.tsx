"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface CtaSplitAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface CtaSplitImageProps extends Omit<React.ComponentProps<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Short benefit list under the description. */
  points?: string[];
  primaryAction?: CtaSplitAction;
  secondaryAction?: CtaSplitAction;
  /** Small print under the actions. */
  note?: React.ReactNode;
  image: { src: string; alt: string; width?: number; height?: number };
  /** Glass card on the image's corner. */
  overlay?: { title: string; description?: string };
  /** Put the image on the start side. @default false */
  reverse?: boolean;
  /** `card` is a neutral surface, `primary` is the brand colour. @default "card" */
  tone?: "card" | "primary";
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;

function ActionButton({ action, variant, primary }: { action: CtaSplitAction; variant: "solid" | "outline"; primary: boolean }) {
  const { label, href, target, rel, onClick } = action;
  /** On the brand surface the solid button inverts so it stays visible. */
  const tone = primary ? (variant === "solid" ? "bg-background text-foreground hover:bg-background/90" : "border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10") : undefined;
  if (href) {
    return (
      <MagneticButton asChild variant={variant} size="lg" className={tone}>
        <a href={href} target={target} rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)} onClick={onClick}>
          {label}
        </a>
      </MagneticButton>
    );
  }
  return (
    <MagneticButton variant={variant} size="lg" className={tone} onClick={onClick}>
      {label}
    </MagneticButton>
  );
}

export function CtaSplitImage({
  eyebrow,
  title,
  description,
  points,
  primaryAction,
  secondaryAction,
  note,
  image,
  overlay,
  reverse = false,
  tone = "card",
  className,
  ...props
}: CtaSplitImageProps) {
  const brand = tone === "primary";
  return (
    <section className={cn("w-full bg-background px-6 py-12 sm:py-16 lg:py-24", className)} {...props}>
      <div
        className={cn(
          "mx-auto grid max-w-6xl overflow-hidden rounded-[var(--radius)] border lg:grid-cols-2",
          brand ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-card text-card-foreground",
        )}
      >
        <div className={cn("flex flex-col items-start justify-center gap-6 p-8 sm:p-12 lg:p-16", reverse && "lg:order-last")}>
          {eyebrow ? (
            <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm", brand ? "border-primary-foreground/30 text-primary-foreground/90" : "border-border text-muted-foreground")}>
              {eyebrow}
            </div>
          ) : null}
          <h2 style={step(1)} className={cn(enter, "text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl")}>
            {title}
          </h2>
          {description ? (
            <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg", brand ? "text-primary-foreground/80" : "text-muted-foreground")}>
              {description}
            </p>
          ) : null}
          {points?.length ? (
            <ul style={step(3)} className={cn(enter, "grid gap-3")}>
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className={cn("mt-1 size-4 shrink-0", brand ? "text-primary-foreground" : "text-primary")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {p}
                </li>
              ))}
            </ul>
          ) : null}
          {primaryAction || secondaryAction ? (
            <div style={step(4)} className={cn(enter, "flex flex-wrap gap-3 pt-2")}>
              {primaryAction ? <ActionButton action={primaryAction} variant="solid" primary={brand} /> : null}
              {secondaryAction ? <ActionButton action={secondaryAction} variant="outline" primary={brand} /> : null}
            </div>
          ) : null}
          {note ? <p className={cn("text-sm", brand ? "text-primary-foreground/70" : "text-muted-foreground")}>{note}</p> : null}
        </div>

        <div className={cn("relative min-h-64 sm:min-h-80 lg:min-h-full", reverse && "lg:order-first")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
          {overlay ? (
            <div style={step(3)} className={cn(enter, "absolute bottom-4 start-4 max-w-64 rounded-lg border border-border bg-background/85 p-3 text-foreground backdrop-blur-sm")}>
              <p className="text-sm font-medium">{overlay.title}</p>
              {overlay.description ? <p className="text-xs text-muted-foreground">{overlay.description}</p> : null}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
