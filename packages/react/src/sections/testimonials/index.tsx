"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";

export interface Testimonial {
  /** Stable key. Defaults to the index. */
  id?: string;
  /** The quote. */
  quote: React.ReactNode;
  /** Author name. */
  name: string;
  /** Role and company, shown under the name. */
  role?: string;
  /** Avatar image URL. Initials are shown when omitted. */
  avatar?: string;
  /** Star rating, 0–5. No stars are shown when omitted. */
  rating?: number;
}

export interface TestimonialsLabels {
  /** Pause button text. */
  pause: string;
  /** Play button text. */
  play: string;
  /** Accessible text for a star rating. */
  rating: (rating: number) => string;
  /** Accessible name of each scrollable row when motion is reduced. */
  scroller: string;
}

export interface TestimonialsProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Layout. `masonry` is a static wall; `marquee` scrolls in rows. */
  variant?: "masonry" | "marquee";
  /** Section heading. */
  title?: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** The testimonials. Four or more is recommended. */
  testimonials: Testimonial[];
  /** Marquee: seconds per loop. */
  speed?: number;
  /** Marquee: number of rows. Rows scroll in opposite directions. */
  rows?: 1 | 2;
  /** Marquee: pause while the mouse is over a row. */
  pauseOnHover?: boolean;
  /** Text overrides for localisation. */
  labels?: Partial<TestimonialsLabels>;
}

const defaultLabels: TestimonialsLabels = {
  pause: "Pause",
  play: "Play",
  rating: (n) => `Rated ${n} out of 5`,
  scroller: "Testimonials",
};

/** Reveal on scroll with tokens only: stays visible without JS, fades only under reduced motion (tokens zero the distance). */
const reveal =
  "group-data-[reveal=armed]/sec:translate-y-(--distance-reveal) group-data-[reveal=armed]/sec:opacity-0 " +
  "group-data-[reveal=seen]/sec:transition-[opacity,translate] group-data-[reveal=seen]/sec:duration-(--duration-slow) " +
  "group-data-[reveal=seen]/sec:ease-(--ease-enter) group-data-[reveal=seen]/sec:[transition-delay:calc(var(--stagger-base)*var(--i,0))]";

const edgeMask =
  "[mask-image:linear-gradient(to_right,transparent,currentColor_8%,currentColor_92%,transparent)]";

function Stars({ rating, label }: { rating: number; label: string }) {
  const filled = Math.round(Math.min(5, Math.max(0, rating)));
  return (
    <span role="img" aria-label={label} className="flex gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          aria-hidden="true"
          className={cn("size-4", i < filled ? "text-chart-4" : "text-muted-foreground/30")}
          fill="currentColor"
        >
          <path d="m10 1.5 2.5 5.4 5.9.7-4.4 4 1.2 5.8L10 14.5 4.8 17.4 6 11.6l-4.4-4 5.9-.7z" />
        </svg>
      ))}
    </span>
  );
}

function Avatar({ name, src }: { name: string; src?: string }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" loading="lazy" decoding="async" className="size-9 shrink-0 rounded-full bg-muted object-cover" />
  ) : (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-medium text-primary"
    >
      {initials}
    </span>
  );
}

function Card({ t, labels, className }: { t: Testimonial; labels: TestimonialsLabels; className?: string }) {
  return (
    <figure
      className={cn(
        "flex flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-5 text-card-foreground shadow-sm shadow-foreground/5",
        className,
      )}
    >
      {t.rating != null && <Stars rating={t.rating} label={labels.rating(Math.round(t.rating))} />}
      <blockquote className="text-sm leading-relaxed text-pretty">
        <p>{t.quote}</p>
      </blockquote>
      <figcaption className="mt-auto flex items-center gap-3">
        <Avatar name={t.name} src={t.avatar} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium">{t.name}</span>
          {t.role && <span className="block truncate text-xs text-muted-foreground">{t.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

/** Looping row. Uses WAAPI so it can pause off-screen, in a hidden tab, on hover and on request. */
function MarqueeRow({
  items,
  labels,
  speed,
  reverse,
  pauseOnHover,
  userPaused,
}: {
  items: Testimonial[];
  labels: TestimonialsLabels;
  speed: number;
  reverse: boolean;
  pauseOnHover: boolean;
  userPaused: boolean;
}) {
  const rowRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const animRef = React.useRef<Animation | null>(null);
  const [inView, setInView] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [hovered, setHovered] = React.useState(false);
  const shouldPause = userPaused || !inView || !tabVisible || hovered;

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // Three copies: the loop moves exactly one copy (1/3 of the track). Flips in RTL.
    const rtl = getComputedStyle(track).direction === "rtl";
    const anim = track.animate(
      [{ transform: "translateX(0)" }, { transform: `translateX(${rtl ? "" : "-"}${100 / 3}%)` }],
      { duration: speed * 1000, iterations: Infinity, direction: reverse ? "reverse" : "normal", easing: "linear" },
    );
    animRef.current = anim;
    return () => anim.cancel();
  }, [speed, reverse]);

  React.useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (shouldPause) anim.pause();
    else anim.play();
  }, [shouldPause, speed, reverse]);

  React.useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const io = new IntersectionObserver(([e]) => setInView(e?.isIntersecting ?? true));
    io.observe(row);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <div
      ref={rowRef}
      className={cn("overflow-hidden", edgeMask)}
      onPointerEnter={(e) => pauseOnHover && e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        {[0, 1, 2].map((copy) => (
          <div
            key={copy}
            className="flex shrink-0 gap-4 pe-4"
            {...(copy > 0 ? { "aria-hidden": true, inert: true } : {})}
          >
            {items.map((t, i) => (
              <Card key={t.id ?? i} t={t} labels={labels} className="w-80 shrink-0" />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Testimonials({
  variant = "masonry",
  title,
  description,
  testimonials,
  speed = 60,
  rows = 2,
  pauseOnHover = true,
  labels: labelOverrides,
  className,
  ...props
}: TestimonialsProps) {
  const labels = { ...defaultLabels, ...labelOverrides };
  const reduced = useReducedMotion();
  const titleId = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const [revealState, setReveal] = React.useState<"idle" | "armed" | "seen">("idle");
  const [userPaused, setUserPaused] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setReveal("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setReveal("seen");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const rowCount = rows === 2 && testimonials.length >= 4 ? 2 : 1;
  const split: Testimonial[][] =
    rowCount === 2
      ? [testimonials.filter((_, i) => i % 2 === 0), testimonials.filter((_, i) => i % 2 === 1)]
      : [testimonials];
  const i = (n: number) => ({ "--i": Math.min(n, stagger.maxItems) }) as React.CSSProperties;

  return (
    <section
      ref={ref}
      data-reveal={revealState}
      aria-labelledby={title ? titleId : undefined}
      className={cn("group/sec w-full py-16 sm:py-24", className)}
      {...props}
    >
      {(title || description) && (
        <div className={cn("mx-auto mb-12 flex max-w-2xl flex-col items-center gap-4 px-4 text-center", reveal)} style={i(0)}>
          {title && (
            <h2 id={titleId} className="text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
              {title}
            </h2>
          )}
          {description && <p className="text-base text-pretty text-muted-foreground">{description}</p>}
        </div>
      )}

      {variant === "masonry" ? (
        <ul role="list" className="mx-auto max-w-6xl columns-1 gap-4 px-4 sm:columns-2 sm:px-6 lg:columns-3">
          {testimonials.map((t, n) => (
            <li key={t.id ?? n} className={cn("mb-4 break-inside-avoid", reveal)} style={i(n + 1)}>
              <Card t={t} labels={labels} />
            </li>
          ))}
        </ul>
      ) : reduced ? (
        <div className="flex flex-col gap-4 px-4">
          {split.map((row, r) => (
            <div
              key={r}
              role="region"
              tabIndex={0}
              aria-label={labels.scroller}
              className={cn(
                "flex snap-x gap-4 overflow-x-auto rounded-[var(--radius)] pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              )}
            >
              {row.map((t, n) => (
                <Card key={t.id ?? n} t={t} labels={labels} className="w-80 shrink-0 snap-start" />
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className={cn("flex flex-col gap-4", reveal)} style={i(1)}>
          {split.map((row, r) => (
            <MarqueeRow
              key={r}
              items={row}
              labels={labels}
              speed={speed}
              reverse={r % 2 === 1}
              pauseOnHover={pauseOnHover}
              userPaused={userPaused}
            />
          ))}
          <div className="flex justify-center">
            <button
              type="button"
              aria-pressed={userPaused}
              onClick={() => setUserPaused((p) => !p)}
              className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {userPaused ? labels.play : labels.pause}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
