"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CtaAction {
  /** Link text. */
  label: string;
  /** Link target. */
  href: string;
}

export interface CtaGradientBorderCardProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Small label above the title. */
  eyebrow?: React.ReactNode;
  /** Heading. */
  title: React.ReactNode;
  /** Text under the heading. */
  description?: React.ReactNode;
  /** Main action. */
  primary: CtaAction;
  /** Second action. */
  secondary?: CtaAction;
  /** Small print under the actions. */
  footnote?: React.ReactNode;
  /** Border gradient stops. Defaults to the theme tokens. */
  colors?: string[];
  /** `hover`: turns while hovered or focused. `loop`: turns continuously with a Pause button. `none`: static. */
  animation?: "hover" | "loop" | "none";
  /** Seconds per full turn. */
  speed?: number;
  /** Border thickness. */
  thickness?: "thin" | "regular";
  /** Text overrides for localisation. */
  labels?: { pause: string; play: string };
}

const defaultColors = ["var(--primary)", "var(--ring)", "var(--chart-2)"];

/** Reveal on scroll with tokens only: stays visible without JS, fades only under reduced motion (tokens zero the distance). */
const reveal =
  "group-data-[reveal=armed]/sec:translate-y-(--distance-reveal) group-data-[reveal=armed]/sec:opacity-0 " +
  "group-data-[reveal=seen]/sec:transition-[opacity,translate] group-data-[reveal=seen]/sec:duration-(--duration-slow) " +
  "group-data-[reveal=seen]/sec:ease-(--ease-enter)";

const actionBase =
  "inline-flex items-center justify-center rounded-[calc(var(--radius)-4px)] px-5 py-2.5 text-sm font-medium transition-colors duration-(--duration-instant) ease-(--ease-standard) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function CtaGradientBorderCard({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  footnote,
  colors = defaultColors,
  animation = "hover",
  speed = 8,
  thickness = "regular",
  labels = { pause: "Pause", play: "Play" },
  className,
  ...props
}: CtaGradientBorderCardProps) {
  const reduced = !!useReducedMotion();
  const titleId = React.useId();
  const rootRef = React.useRef<HTMLElement>(null);
  const spinRef = React.useRef<HTMLDivElement>(null);
  const animRef = React.useRef<Animation | null>(null);
  const [revealState, setRevealState] = React.useState<"idle" | "armed" | "seen">("idle");
  const [inView, setInView] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [hovered, setHovered] = React.useState(false);
  const [userPaused, setUserPaused] = React.useState(false);

  const moves = animation !== "none" && !reduced;
  const play = moves && inView && tabVisible && (animation === "loop" ? !userPaused : hovered);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    setRevealState("armed");
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e?.isIntersecting ?? true);
        if (e?.isIntersecting) setRevealState("seen");
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  React.useEffect(() => {
    const layer = spinRef.current;
    if (!layer || !moves) return;
    // Turns in the reading direction, so it flips in RTL.
    const rtl = getComputedStyle(layer).direction === "rtl";
    const anim = layer.animate([{ transform: "rotate(0turn)" }, { transform: "rotate(1turn)" }], {
      duration: speed * 1000,
      iterations: Infinity,
      direction: rtl ? "reverse" : "normal",
      easing: "linear",
    });
    anim.pause();
    animRef.current = anim;
    return () => anim.cancel();
  }, [moves, speed]);

  React.useEffect(() => {
    const anim = animRef.current;
    if (!anim) return;
    if (play) anim.play();
    else anim.pause();
  }, [play, moves, speed]);

  const gradient = `conic-gradient(from 0deg, ${[...colors, colors[0]].join(", ")})`;
  const thin = thickness === "thin";

  return (
    <section
      ref={rootRef}
      data-reveal={revealState}
      aria-labelledby={titleId}
      className={cn("group/sec w-full px-4 py-16 sm:px-6 sm:py-24", className)}
      {...props}
    >
      <div
        className={cn(
          "relative mx-auto max-w-4xl overflow-hidden rounded-[var(--radius)]",
          thin ? "p-px" : "p-0.5",
          reveal,
        )}
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
        onFocus={() => setHovered(true)}
        onBlur={() => setHovered(false)}
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center">
          <div ref={spinRef} className="aspect-square w-[150%] shrink-0 will-change-transform" style={{ background: gradient }} />
        </div>
        <div
          className={cn(
            "relative flex flex-col items-center gap-6 bg-card px-6 py-12 text-center text-card-foreground sm:px-12 sm:py-16",
            thin ? "rounded-[calc(var(--radius)-1px)]" : "rounded-[calc(var(--radius)-2px)]",
          )}
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-linear-to-b from-primary/10 to-transparent" />
          {animation === "loop" && moves && (
            <button
              type="button"
              aria-pressed={userPaused}
              onClick={() => setUserPaused((p) => !p)}
              className="absolute end-3 top-3 z-10 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {userPaused ? labels.play : labels.pause}
            </button>
          )}
          {eyebrow && <p className="relative text-sm font-medium text-primary">{eyebrow}</p>}
          <h2 id={titleId} className="relative max-w-2xl text-3xl font-semibold tracking-tight text-balance text-foreground sm:text-4xl">
            {title}
          </h2>
          {description && <p className="relative max-w-xl text-base text-pretty text-muted-foreground">{description}</p>}
          <div className="relative flex flex-wrap items-center justify-center gap-3">
            <a href={primary.href} className={cn(actionBase, "bg-primary text-primary-foreground hover:bg-primary/90")}>
              {primary.label}
            </a>
            {secondary && (
              <a href={secondary.href} className={cn(actionBase, "border border-border bg-background text-foreground hover:bg-muted")}>
                {secondary.label}
              </a>
            )}
          </div>
          {footnote && <p className="relative text-xs text-muted-foreground">{footnote}</p>}
        </div>
      </div>
    </section>
  );
}
