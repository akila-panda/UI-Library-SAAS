"use client";

import * as React from "react";
import { animate, motion, useInView, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface Logo {
  /** Company name. Used as the image alt text and the accessible name. */
  name: string;
  /** Image URL. */
  src?: string;
  /** Inline mark (SVG or any node). Used instead of `src`. */
  logo?: React.ReactNode;
  /** Makes the logo a link. */
  href?: string;
}

export interface LogoCloudProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Companies to show. */
  logos: Logo[];
  /** Caption above the logos, e.g. "Trusted by teams at". */
  title?: React.ReactNode;
  /** "grid" wraps logos in rows, "marquee" scrolls them in one line. @default "grid" */
  variant?: "grid" | "marquee";
  /** Marquee only: seconds for one full loop. @default 40 */
  speed?: number;
  /** Marquee only: pause while a mouse is over it. @default true */
  pauseOnHover?: boolean;
  /** Marquee only: how many times the list repeats inside each half of the track. @default 2 */
  repeat?: number;
  /** Marquee only: fade the edges. @default true */
  fade?: boolean;
}

const mark =
  "grayscale opacity-60 transition-[filter,opacity] duration-(--duration-base) hover:grayscale-0 hover:opacity-100 focus-visible:grayscale-0 focus-visible:opacity-100";

function LogoItem({ logo, interactive = true }: { logo: Logo; interactive?: boolean }) {
  const body = logo.src ? (
    <img src={logo.src} alt={logo.name} loading="lazy" className="h-7 w-auto max-w-32 object-contain" />
  ) : (
    <span role="img" aria-label={logo.name} className="inline-flex h-7 items-center">{logo.logo ?? logo.name}</span>
  );
  return logo.href && interactive ? (
    <a href={logo.href} className={cn(mark, "inline-flex items-center rounded-md px-1 py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring")}>
      {body}
    </a>
  ) : (
    <span className={cn(mark, "inline-flex items-center px-1 py-1")}>{body}</span>
  );
}

/** Row of customer or partner logos. Grayscale until hovered, as a reveal-on-scroll grid or a pausable marquee. */
export function LogoCloud({
  logos,
  title,
  variant = "grid",
  speed = 40,
  pauseOnHover = true,
  repeat = 2,
  fade = true,
  className,
  ...props
}: LogoCloudProps) {
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const track = React.useRef<HTMLDivElement>(null);
  const controls = React.useRef<AnimationPlaybackControls | null>(null);
  const inView = useInView(root, { once: variant === "grid", amount: variant === "grid" ? 0.2 : 0 });
  const [armed, setArmed] = React.useState(false);
  const [userPaused, setUserPaused] = React.useState(false);
  const [hovered, setHovered] = React.useState(false);
  const [tabHidden, setTabHidden] = React.useState(false);
  React.useEffect(() => setArmed(true), []);

  const marquee = variant === "marquee" && !reducedMotion;

  React.useEffect(() => {
    const el = track.current;
    if (!marquee || !el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    controls.current = animate(el, { x: rtl ? ["0%", "50%"] : ["0%", "-50%"] }, { duration: speed, ease: "linear", repeat: Infinity });
    controls.current.pause();
    return () => controls.current?.stop();
  }, [marquee, speed]);

  React.useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  React.useEffect(() => {
    const run = inView && !userPaused && !tabHidden && !(pauseOnHover && hovered);
    if (run) controls.current?.play();
    else controls.current?.pause();
  }, [inView, userPaused, tabHidden, hovered, pauseOnHover, marquee]);

  const shown = !armed || inView;
  const reveal = (i: number) => ({
    initial: false as const,
    animate: shown ? { opacity: 1, y: 0 } : reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    transition: reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });

  const list = (aria?: boolean) => (
    <ul className="flex shrink-0 items-center gap-x-12 pe-12" aria-hidden={aria || undefined}>
      {Array.from({ length: repeat }, (_, r) =>
        logos.map((l) => (
          <li key={`${r}-${l.name}`} className="shrink-0">
            <LogoItem logo={l} interactive={!aria} />
          </li>
        )),
      )}
    </ul>
  );

  return (
    <section aria-labelledby={title ? `${uid}-t` : undefined} className={cn("mx-auto w-full max-w-6xl px-6 py-12", className)} {...props}>
      {title && (
        <p id={`${uid}-t`} className="mb-8 text-center text-sm font-medium text-muted-foreground">
          {title}
        </p>
      )}

      {variant === "grid" ? (
        <div ref={root}>
          <ul className="grid grid-cols-2 items-center justify-items-center gap-x-8 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
            {logos.map((l, i) => (
              <motion.li key={l.name} {...reveal(i)}>
                <LogoItem logo={l} />
              </motion.li>
            ))}
          </ul>
        </div>
      ) : reducedMotion ? (
        <div tabIndex={0} role="region" aria-label={typeof title === "string" ? title : "Logos"} className="overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring">
          <ul className="flex w-max items-center gap-x-12 px-1">
            {logos.map((l) => (
              <li key={l.name} className="shrink-0">
                <LogoItem logo={l} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div
            ref={root}
            className={cn("overflow-hidden", fade && "[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]")}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            <div ref={track} className="flex w-max will-change-transform">
              {list()}
              {list(true)}
            </div>
          </div>
          <button
            type="button"
            aria-pressed={userPaused}
            onClick={() => setUserPaused((p) => !p)}
            className="inline-flex size-8 items-center justify-center self-end rounded-lg text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="sr-only">{userPaused ? "Play logo scroll" : "Pause logo scroll"}</span>
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" className="size-3.5">
              {userPaused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}
            </svg>
          </button>
        </div>
      )}
    </section>
  );
}
