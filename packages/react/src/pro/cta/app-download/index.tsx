"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";

export interface AppStore {
  /** Store name, e.g. "App Store". Shown as text; bring your own artwork via `icon`. */
  name: string;
  href: string;
  /** Small line above the name. @default "Download on" */
  prefix?: string;
  /** Mark or glyph (decorative). A generic arrow is used when omitted. */
  icon?: React.ReactNode;
}

export interface CtaAppDownloadProps extends Omit<React.ComponentProps<"section">, "title"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  stores: AppStore[];
  /** QR code you supply (image or SVG) with a caption. */
  qr?: { node: React.ReactNode; caption: string };
  /** Store rating shown with stars. */
  rating?: { value: number; label: string };
  /** What is shown on the phone's screen. Falls back to a sample. */
  screen?: React.ReactNode;
  /** Accessible description of the phone mock. @default "App preview" */
  screenLabel?: string;
  /** Put the phone on the start side. @default false */
  reverse?: boolean;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Stars({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="flex gap-0.5 text-primary">
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span key={i} className="relative inline-block size-4">
            <svg viewBox="0 0 16 16" className="absolute inset-0 size-4 text-muted-foreground/30" fill="currentColor">
              <path d="M8 1.5l1.9 4.2 4.6.4-3.5 3 1.1 4.5L8 11.2 3.9 13.6 5 9.1 1.5 6.1l4.6-.4z" />
            </svg>
            <span className="absolute inset-y-0 start-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor">
                <path d="M8 1.5l1.9 4.2 4.6.4-3.5 3 1.1 4.5L8 11.2 3.9 13.6 5 9.1 1.5 6.1l4.6-.4z" />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}

function SampleScreen() {
  return (
    <div className="flex h-full flex-col gap-3 p-4 pt-9">
      <div className="h-3 w-1/3 rounded-full bg-muted-foreground/30" />
      <div className="rounded-xl bg-primary p-4 text-primary-foreground">
        <div className="h-2.5 w-1/3 rounded-full bg-primary-foreground/60" />
        <div className="mt-3 h-6 w-2/3 rounded-md bg-primary-foreground/90" />
      </div>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
          <div className="size-8 rounded-lg bg-muted" />
          <div className="flex-1">
            <div className="h-2.5 w-3/4 rounded-full bg-muted-foreground/30" />
            <div className="mt-2 h-2 w-1/2 rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function CtaAppDownload({
  eyebrow,
  title,
  description,
  stores,
  qr,
  rating,
  screen,
  screenLabel = "App preview",
  reverse = false,
  className,
  ...props
}: CtaAppDownloadProps) {
  return (
    <section className={cn("w-full bg-background px-6 py-12 text-foreground sm:py-16 lg:py-24", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-center gap-10 overflow-hidden rounded-[var(--radius)] border border-border bg-card px-8 pt-12 sm:px-12 lg:grid-cols-2 lg:gap-16 lg:px-16 lg:pt-0">
        <div className={cn("flex flex-col items-start gap-6 lg:py-16", reverse && "lg:order-last")}>
          {eyebrow ? (
            <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-sm text-muted-foreground")}>
              {eyebrow}
            </div>
          ) : null}
          <h2 style={step(1)} className={cn(enter, "text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl")}>
            {title}
          </h2>
          {description ? (
            <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}

          <div style={step(3)} className={cn(enter, "flex flex-wrap items-center gap-4")}>
            <ul className="flex flex-wrap gap-3">
              {stores.map((s) => (
                <li key={s.name}>
                  <a
                    href={s.href}
                    className={cn(
                      "inline-flex h-14 items-center gap-3 rounded-xl bg-foreground px-5 text-background transition-colors duration-(--duration-instant) hover:bg-foreground/90",
                      focus,
                    )}
                  >
                    <span aria-hidden="true" className="grid size-6 place-items-center">
                      {s.icon ?? (
                        <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M8 2v8M4.5 7L8 10.5 11.5 7M3 13.5h10" />
                        </svg>
                      )}
                    </span>
                    <span className="text-start leading-tight">
                      <span className="block text-xs opacity-80">{s.prefix ?? "Download on"}</span>
                      <span className="block text-base font-medium">{s.name}</span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {qr ? (
              <figure className="flex items-center gap-3">
                <div className="grid size-20 place-items-center overflow-hidden rounded-lg border border-border bg-background p-1.5">{qr.node}</div>
                <figcaption className="max-w-28 text-xs text-muted-foreground">{qr.caption}</figcaption>
              </figure>
            ) : null}
          </div>

          {rating ? (
            <p style={step(4)} className={cn(enter, "flex items-center gap-2 text-sm text-muted-foreground")}>
              <span role="img" aria-label={`${rating.value} out of 5`} className="flex">
                <Stars value={rating.value} />
              </span>
              <span className="tabular-nums">{rating.label}</span>
            </p>
          ) : null}
        </div>

        <div style={step(2)} className={cn(enter, "flex justify-center", reverse && "lg:order-first")}>
          <div
            role="img"
            aria-label={screenLabel}
            className="relative h-80 w-56 shrink-0 overflow-hidden rounded-t-[2.25rem] border-4 border-b-0 border-foreground/90 bg-background shadow-2xl shadow-foreground/10 sm:h-96 sm:w-64 lg:h-[26rem] lg:translate-y-8"
          >
            <div aria-hidden="true" className="absolute inset-x-0 top-2 z-10 mx-auto h-4 w-16 rounded-full bg-foreground/90" />
            {screen ?? <SampleScreen />}
          </div>
        </div>
      </div>
    </section>
  );
}
