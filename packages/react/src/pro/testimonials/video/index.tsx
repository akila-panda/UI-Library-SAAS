"use client";

import * as React from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";

export interface VideoTestimonial {
  id: string;
  name: string;
  role?: string;
  company?: string;
  /** Short pull quote shown under the video. */
  quote?: string;
  /** Thumbnail shown before play. */
  poster: string;
  video: {
    src: string;
    type?: string;
    /** Caption tracks. Provide them: these videos carry speech. */
    tracks?: { src: string; srcLang: string; label: string; default?: boolean }[];
  };
  /** Length shown on the thumbnail, e.g. "1:24". */
  duration?: string;
}

export interface TestimonialsVideoProps extends Omit<React.ComponentProps<"section">, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  items: VideoTestimonial[];
  /** `featured` makes the first video large beside a stack of the rest. @default "grid" */
  layout?: "grid" | "featured";
  /** Called when a video starts. */
  onVideoPlay?: (item: VideoTestimonial) => void;
  /** Labels (translate here). `{name}` is replaced. */
  labels?: Partial<{ play: string; duration: string }>;
}

const defaults = { play: "Play video testimonial from {name}", duration: "Length {time}" };
const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Card({
  item,
  active,
  onStart,
  index,
  large,
  labels,
}: {
  item: VideoTestimonial;
  active: boolean;
  onStart: () => void;
  index: number;
  large?: boolean;
  labels: typeof defaults;
}) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const boxRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(boxRef, { amount: 0.1 });

  React.useEffect(() => {
    if (active) videoRef.current?.focus();
  }, [active]);

  React.useEffect(() => {
    if (active && !inView) videoRef.current?.pause();
  }, [active, inView]);

  return (
    <li style={step(index + 1)} className={cn(enter, "flex flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground", large && "lg:row-span-3")}>
      <div ref={boxRef} className="relative aspect-video w-full bg-muted">
        {active ? (
          <video
            ref={videoRef}
            controls
            autoPlay
            playsInline
            preload="metadata"
            poster={item.poster}
            aria-label={`${item.name}${item.company ? `, ${item.company}` : ""}`}
            className={cn("size-full object-cover", focus)}
          >
            <source src={item.video.src} type={item.video.type} />
            {item.video.tracks?.map((t) => (
              <track key={t.src} kind="captions" src={t.src} srcLang={t.srcLang} label={t.label} default={t.default} />
            ))}
          </video>
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.poster} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
            <button
              type="button"
              onClick={onStart}
              aria-label={labels.play.replace("{name}", item.name)}
              className={cn("group absolute inset-0 grid place-items-center bg-foreground/10 transition-colors duration-(--duration-fast) hover:bg-foreground/20", focus)}
            >
              <span className="grid size-14 place-items-center rounded-full bg-background text-foreground shadow-lg transition-transform duration-(--duration-base) ease-(--ease-standard) group-hover:scale-105">
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-5 fill-current rtl:-scale-x-100">
                  <path d="M5 3l8 5-8 5z" />
                </svg>
              </span>
            </button>
            {item.duration ? (
              <span className="pointer-events-none absolute bottom-2 end-2 rounded-md bg-background/85 px-2 py-0.5 text-xs tabular-nums backdrop-blur-sm">
                <span className="sr-only">{labels.duration.replace("{time}", item.duration)}</span>
                <span aria-hidden="true">{item.duration}</span>
              </span>
            ) : null}
          </>
        )}
      </div>
      <figure className="flex flex-1 flex-col gap-3 p-5">
        {item.quote ? (
          <blockquote>
            <p className={cn("text-pretty", large ? "text-lg sm:text-xl" : "text-base")}>“{item.quote}”</p>
          </blockquote>
        ) : null}
        <figcaption className="mt-auto text-sm">
          <span className="font-medium">{item.name}</span>
          {item.role || item.company ? <span className="block text-muted-foreground">{[item.role, item.company].filter(Boolean).join(", ")}</span> : null}
        </figcaption>
      </figure>
    </li>
  );
}

export function TestimonialsVideo({ title, description, items, layout = "grid", onVideoPlay, labels: labelsProp, className, ...props }: TestimonialsVideoProps) {
  const labels = { ...defaults, ...labelsProp };
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const featured = layout === "featured";

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-center gap-4 text-center">
          {title ? (
            <h2 style={step(0)} className={cn(enter, "text-balance text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl")}>
              {title}
            </h2>
          ) : null}
          {description ? (
            <p style={step(1)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}
        </div>
        <ul className={cn("mt-12 grid gap-6 sm:grid-cols-2", featured ? "lg:grid-cols-[1.4fr_1fr]" : "lg:grid-cols-3")}>
          {items.map((item, i) => (
            <Card
              key={item.id}
              item={item}
              index={i}
              large={featured && i === 0}
              labels={labels}
              active={activeId === item.id}
              onStart={() => {
                setActiveId(item.id);
                onVideoPlay?.(item);
              }}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
