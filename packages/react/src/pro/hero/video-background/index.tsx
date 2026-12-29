"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { stagger } from "@/lib/motion";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroVideoAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroVideoBackgroundProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** Background clip. It is decorative, so it is hidden from assistive tech. */
  video: { src: string; type?: string; poster: string };
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroVideoAction;
  secondaryAction?: HeroVideoAction;
  /** Text alignment. @default "center" */
  align?: "center" | "start";
  /** Opacity of the contrast layer over the video, 0–1. @default 0.6 */
  scrim?: number;
  /** Skip autoplay when the browser asks to save data. @default true */
  respectSaveData?: boolean;
  /** Control labels (translate here). */
  labels?: { play?: string; pause?: string };
  /** Slot below the actions. */
  children?: React.ReactNode;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function ActionButton({ action, variant }: { action: HeroVideoAction; variant: "solid" | "outline" }) {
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

export function HeroVideoBackground({
  video,
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  align = "center",
  scrim = 0.6,
  respectSaveData = true,
  labels,
  className,
  children,
  ...props
}: HeroVideoBackgroundProps) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.25 });
  const [tabVisible, setTabVisible] = React.useState(true);
  const [saveData, setSaveData] = React.useState(false);
  /** null = automatic; true/false = the person chose. */
  const [choice, setChoice] = React.useState<boolean | null>(null);
  const wantsPlay = choice ?? !(reduced || (respectSaveData && saveData));
  const l = { play: "Play background video", pause: "Pause background video", ...labels };

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setSaveData(Boolean(conn?.saveData));
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  React.useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (wantsPlay && inView && tabVisible) v.play().catch(() => {});
    else v.pause();
  }, [wantsPlay, inView, tabVisible]);

  const centered = align === "center";

  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <video
        ref={ref}
        aria-hidden="true"
        tabIndex={-1}
        muted
        loop
        playsInline
        preload="metadata"
        poster={video.poster}
        className="absolute inset-0 -z-20 size-full object-cover"
      >
        <source src={video.src} type={video.type} />
      </video>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-background" style={{ opacity: scrim }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-background to-transparent" />

      <div
        className={cn(
          "mx-auto flex min-h-[32rem] max-w-6xl flex-col justify-center gap-6 px-6 py-20 sm:min-h-[38rem] lg:py-28",
          centered ? "items-center text-center" : "items-start text-start",
        )}
      >
        {eyebrow ? (
          <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground backdrop-blur-sm")}>
            {eyebrow}
          </div>
        ) : null}
        <h1 style={step(1)} className={cn(enter, "max-w-3xl text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl")}>
          {title}
        </h1>
        {description ? (
          <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
            {description}
          </p>
        ) : null}
        {primaryAction || secondaryAction ? (
          <div style={step(3)} className={cn(enter, "flex flex-wrap gap-3 pt-2", centered && "justify-center")}>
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

      <button
        type="button"
        onClick={() => setChoice(!wantsPlay)}
        className={cn(
          "absolute bottom-4 end-4 inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background/80 px-3 text-sm backdrop-blur-sm transition-colors duration-(--duration-instant) hover:bg-background",
          focus,
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
          {wantsPlay ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
        </svg>
        {wantsPlay ? l.pause : l.play}
      </button>
    </section>
  );
}
