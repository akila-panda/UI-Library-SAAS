"use client";

import * as React from "react";
import { motion, useAnimate, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";

export interface TimelineMedia {
  /** @default "image" */
  type?: "image" | "video";
  src: string;
  /** Image alt text, or the accessible name of the video. */
  alt?: string;
  /** Video poster. */
  poster?: string;
  /** CSS aspect-ratio, reserved before the file loads so nothing shifts. @default "16 / 9" */
  aspectRatio?: string;
}

export interface TimelineItem {
  /** Date or period label, e.g. "Mar 2026". */
  date: string;
  title: string;
  content: React.ReactNode;
  /** Stable key. Falls back to date + title. */
  id?: string;
  /** Version badge, e.g. "v2.4". */
  version?: string;
  /** Tag chips (muted). */
  tags?: string[];
  /** Image or video below the content. Lazy loaded, no layout shift. */
  media?: TimelineMedia;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Entries, oldest to newest (or any order you like). */
  items: TimelineItem[];
  /** "left": one column, line at the start edge. "alternate": zig-zag around a centre line from `md` up (ignored by `changelog`). @default "left" */
  align?: "left" | "alternate";
  /** Dates stick while their entry is on screen. @default true */
  sticky?: boolean;
  /** `changelog`: sticky date column, version badge, tag chips. `steps`: numbered nodes. @default "default" */
  variant?: "default" | "changelog" | "steps";
}

const ACTIVE_BAND = "-40% 0px -59% 0px"; // a 1%-tall line at 40% of the viewport
const REACH_BAND = "0px 0px -40% 0px"; // the progress head is never above 60% of the viewport
const PULSE_SCALE = 1.25;
const TIMELINE_SUPPORT = "animation-timeline: view()";

// Scroll-driven progress: the track defines a view timeline (inset 60% top, 30% bottom = start at 70%, end at 60%).
const css = `
@keyframes ui-tl-grow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
@supports (animation-timeline: view()){
.ui-tl-track{view-timeline-name:--ui-tl;view-timeline-axis:block;view-timeline-inset:60% 30%}
.ui-tl-fill{animation:ui-tl-grow linear both;animation-duration:auto;animation-timeline:--ui-tl}
}
`;

const noopSubscribe = () => () => {};
function useTimelineSupport(): boolean {
  return React.useSyncExternalStore(
    noopSubscribe,
    () => typeof CSS !== "undefined" && CSS.supports(TIMELINE_SUPPORT),
    () => false,
  );
}

/** JS fallback for browsers without scroll-driven animations. Mounted only there. */
function FallbackLine({ target }: { target: React.RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 70%", "end 60%"] /* same range as the CSS timeline */ });
  return <motion.div className="h-full origin-top bg-primary" style={{ scaleY: scrollYProgress }} />;
}

function Node({ variant, number, reached, pulse, alternate, reducedMotion, index }: {
  variant: NonNullable<TimelineProps["variant"]>;
  number: number;
  reached: boolean;
  pulse: boolean;
  alternate: boolean;
  reducedMotion: boolean;
  index: number;
}) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const done = React.useRef(false);
  const steps = variant === "steps";

  // "Line arrives, dot answers": ring 1 -> 1.25 -> 1, once.
  React.useEffect(() => {
    if (!pulse || done.current || reducedMotion || !scope.current) return;
    done.current = true;
    const el = scope.current;
    void (async () => {
      await animate(el, { scale: PULSE_SCALE }, spring.playful);
      await animate(el, { scale: 1 }, spring.playful);
    })();
  }, [pulse, reducedMotion, animate, scope]);

  return (
    <span
      aria-hidden="true"
      data-ui-tl-node=""
      data-index={index}
      className={cn(
        "absolute start-0",
        steps ? "top-0 size-7" : "top-1.5 size-[0.9375rem]",
        alternate && (steps ? "md:start-[calc(50%-0.875rem)]" : "md:start-[calc(50%-0.46875rem)]"),
      )}
    >
      <span ref={scope} className="relative flex size-full items-center justify-center rounded-full border-2 border-border bg-background">
        <span
          data-reached={reached ? "true" : "false"}
          className="absolute -inset-0.5 rounded-full border-2 border-primary bg-primary opacity-0 transition-opacity duration-(--duration-fast) data-[reached=true]:opacity-100"
        />
        {steps ? (
          <span
            className={cn(
              "relative text-xs font-semibold tabular-nums transition-colors duration-(--duration-base)",
              reached ? "text-primary-foreground" : "text-muted-foreground",
            )}
          >
            {number}
          </span>
        ) : null}
      </span>
    </span>
  );
}

function Media({ media }: { media: TimelineMedia }) {
  const [loaded, setLoaded] = React.useState(false);
  const video = media.type === "video";
  return (
    <div style={{ aspectRatio: media.aspectRatio ?? "16 / 9" }} className="relative mt-4 overflow-hidden rounded-[var(--radius)] border border-border bg-muted">
      {video ? (
        <video
          src={media.src}
          poster={media.poster}
          aria-label={media.alt}
          controls
          muted
          playsInline
          preload="none"
          className="absolute inset-0 size-full object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={(el) => {
            if (el?.complete && el.naturalWidth > 0) setLoaded(true);
          }}
          src={media.src}
          alt={media.alt ?? ""}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          data-loaded={loaded ? "true" : "false"}
          className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-(--duration-base) data-[loaded=true]:opacity-100"
        />
      )}
    </div>
  );
}

function Tags({ tags }: { tags: string[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag} className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
          {tag}
        </li>
      ))}
    </ul>
  );
}

function VersionBadge({ version }: { version: string }) {
  return <span className="inline-flex items-center rounded-md border border-border px-1.5 py-0.5 font-mono text-xs font-medium text-foreground">{version}</span>;
}

interface EntryProps {
  item: TimelineItem;
  index: number;
  variant: NonNullable<TimelineProps["variant"]>;
  alternate: boolean;
  sticky: boolean;
  active: boolean;
  reached: boolean;
  pulse: boolean;
  reducedMotion: boolean;
  claim: () => number;
}

function Entry({ item, index, variant, alternate, sticky, active, reached, pulse, reducedMotion, claim }: EntryProps) {
  const ref = React.useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [reveal, setReveal] = React.useState<{ delay: number } | null>(null);
  const changelog = variant === "changelog";
  const steps = variant === "steps";
  const split = alternate && !changelog;

  // Entrance runs once. Items that appear together are staggered, capped at stagger.maxItems.
  React.useEffect(() => {
    if (inView && !reveal) setReveal({ delay: claim() });
  }, [inView, reveal, claim]);

  const shown = reducedMotion || reveal !== null;
  const date = (
    <span
      className={cn(
        "block bg-background py-1 text-sm font-medium tabular-nums transition-colors duration-(--duration-base)",
        reached ? "text-foreground" : "text-muted-foreground",
        !changelog && sticky && "sticky top-4 z-10",
      )}
    >
      {item.date}
    </span>
  );
  const body = (
    <>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <h3
          className={cn(
            "text-lg font-semibold tracking-tight transition-colors duration-(--duration-base)",
            active ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {item.title}
        </h3>
        {item.version && !changelog ? <VersionBadge version={item.version} /> : null}
      </div>
      {item.tags?.length ? <Tags tags={item.tags} /> : null}
      <div className="mt-2 text-sm text-muted-foreground [&_a]:rounded-sm [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ring">
        {item.content}
      </div>
      {item.media ? <Media media={item.media} /> : null}
    </>
  );

  return (
    <motion.li
      ref={ref}
      data-ui-tl-item=""
      data-index={index}
      data-active={active ? "true" : "false"}
      aria-current={active ? "step" : undefined}
      className={cn(
        "relative pb-12 last:pb-0",
        steps ? "ps-12" : "ps-8",
        split && "md:grid md:grid-cols-2 md:gap-x-16 md:ps-0",
        changelog && "md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-8",
      )}
      initial={{ opacity: 0, y: distance.reveal }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: distance.reveal }}
      transition={reducedMotion ? { opacity: reduced, y: { duration: 0 } } : { ...spring.gentle, delay: reveal?.delay ?? 0 }}
    >
      <Node variant={variant} number={index + 1} reached={reached} pulse={pulse} alternate={split} reducedMotion={reducedMotion} index={index} />
      {changelog ? (
        <>
          <div className={cn("flex flex-wrap items-center gap-x-3 md:flex-col md:items-start md:gap-y-1 md:self-start", sticky && "md:sticky md:top-[var(--navbar-offset,6rem)]")}>
            {date}
            {item.version ? <VersionBadge version={item.version} /> : null}
          </div>
          <div>{body}</div>
        </>
      ) : (
        <div className={cn(split && (index % 2 === 0 ? "md:col-start-1 md:text-end" : "md:col-start-2"))}>
          {date}
          {body}
        </div>
      )}
    </motion.li>
  );
}

export function Timeline({ items, align = "left", sticky = true, variant = "default", className, ...props }: TimelineProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const supported = useTimelineSupport();
  const alternate = align === "alternate" && variant !== "changelog";
  const steps = variant === "steps";
  const [active, setActive] = React.useState(-1);
  const [reachedList, setReachedList] = React.useState<boolean[]>([]);
  const [pulsed, setPulsed] = React.useState<number[]>([]);
  const batch = React.useRef(0);
  const batchFrame = React.useRef(0);

  const claim = React.useCallback(() => {
    const n = batch.current++;
    if (n === 0) batchFrame.current = requestAnimationFrame(() => (batch.current = 0));
    return Math.min(n, stagger.maxItems) * stagger.base;
  }, []);
  React.useEffect(() => () => cancelAnimationFrame(batchFrame.current), []);

  // Active item: the one crossing the 40% line. Keeps the last one when none does.
  React.useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const live = new Set<number>();
    const io = new IntersectionObserver(
      (records) => {
        for (const r of records) {
          const i = Number((r.target as HTMLElement).dataset.index);
          if (r.isIntersecting) live.add(i);
          else live.delete(i);
        }
        if (live.size) setActive(Math.max(...live));
      },
      { rootMargin: ACTIVE_BAND, threshold: 0 },
    );
    root.querySelectorAll("[data-ui-tl-item]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length]);

  // A node is reached once it is above the 60% line, so the dot never fills before the line gets there.
  // The first batch only sets the starting state; later changes pulse.
  React.useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion || typeof IntersectionObserver === "undefined") return;
    const state: boolean[] = [];
    let settled = false;
    const io = new IntersectionObserver(
      (records) => {
        const newly: number[] = [];
        for (const r of records) {
          const i = Number((r.target as HTMLElement).dataset.index);
          const line = r.rootBounds ? r.rootBounds.bottom : window.innerHeight * 0.6;
          const now = r.boundingClientRect.top <= line;
          if (settled && now && !state[i]) newly.push(i);
          state[i] = now;
        }
        settled = true;
        setReachedList([...state]);
        if (newly.length) setPulsed((p) => [...new Set([...p, ...newly])]);
      },
      { rootMargin: REACH_BAND, threshold: 0 },
    );
    root.querySelectorAll("[data-ui-tl-node]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length, reducedMotion]);

  const mode = reducedMotion ? "static" : supported ? "css" : "js";

  return (
    <div ref={ref} className={cn("relative", className)} {...props}>
      <style>{css}</style>
      {/* Track + progress line (decorative). Only transform animates. */}
      <div
        aria-hidden="true"
        data-ui-tl-line={mode}
        className={cn(
          "ui-tl-track absolute inset-y-0 w-px bg-border",
          steps ? "start-[calc(0.875rem-0.5px)]" : "start-[0.4375rem]",
          alternate && "md:start-[calc(50%-0.5px)]",
        )}
      >
        {mode === "static" ? <div className="h-full bg-primary" /> : mode === "css" ? <div className="ui-tl-fill h-full origin-top bg-primary" /> : <FallbackLine target={ref} />}
      </div>

      <ol className="relative m-0 list-none p-0">
        {items.map((item, i) => (
          <Entry
            key={item.id ?? `${item.date}-${item.title}`}
            item={item}
            index={i}
            variant={variant}
            alternate={alternate}
            sticky={sticky}
            active={active === i}
            reached={reducedMotion || reachedList[i] === true}
            pulse={pulsed.includes(i)}
            reducedMotion={reducedMotion}
            claim={claim}
          />
        ))}
      </ol>
    </div>
  );
}
