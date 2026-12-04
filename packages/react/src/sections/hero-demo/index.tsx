"use client";

import * as React from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { spring, stagger } from "@/lib/motion";
import { Sparkles } from "@/components/ui/sparkles";
import { Marquee } from "@/components/ui/marquee";
import { MagneticButton } from "@/components/ui/magnetic-button";

export interface HeroDemoAction {
  label: React.ReactNode;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface HeroDemoVideo {
  src: string;
  /** Shown before play and under reduced motion. */
  poster?: string;
  /** Accessible name for the video. */
  label: string;
  /** Optional caption tracks. */
  tracks?: { src: string; srcLang: string; label: string; default?: boolean }[];
}

export interface HeroDemoLogo {
  name: string;
  /** Custom mark. Defaults to the name as text. */
  node?: React.ReactNode;
  href?: string;
}

export interface HeroDemoProps extends Omit<React.ComponentProps<"section">, "title"> {
  /** `video` plays a muted loop; `tilt` tilts any media toward the pointer. @default "video" */
  variant?: "video" | "tilt";
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  primaryAction?: HeroDemoAction;
  secondaryAction?: HeroDemoAction;
  /** Used when `variant="video"`. */
  video?: HeroDemoVideo;
  /** Used when `variant="tilt"`: the product screenshot or mock. */
  media?: React.ReactNode;
  /** Maximum tilt in degrees. @default 8 */
  maxTilt?: number;
  /** Customer logos shown in a Marquee under the demo. */
  logos?: HeroDemoLogo[];
  /** Small label above the logos. */
  logosLabel?: React.ReactNode;
  /** Sparkles props (background mode). */
  sparklesProps?: Omit<React.ComponentProps<typeof Sparkles>, "children" | "mode">;
  /** Marquee props. */
  marqueeProps?: Omit<React.ComponentProps<typeof Marquee>, "children">;
  /** Labels for the controls (translate here). */
  labels?: { play?: string; pause?: string; pauseLogos?: string; resumeLogos?: string };
  /** Slot below the actions. */
  children?: React.ReactNode;
}

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function ActionButton({ action, variant }: { action: HeroDemoAction; variant: "solid" | "outline" }) {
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

function DemoVideo({ video, labels }: { video: HeroDemoVideo; labels: Required<NonNullable<HeroDemoProps["labels"]>> }) {
  const ref = React.useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { amount: 0.4 });
  const [tabVisible, setTabVisible] = React.useState(true);
  /** null = automatic (play unless reduced motion); true/false = the person chose. */
  const [choice, setChoice] = React.useState<boolean | null>(null);
  const wantsPlay = choice ?? !reduced;

  React.useEffect(() => {
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  React.useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (wantsPlay && inView && tabVisible) v.play().catch(() => {});
    else v.pause();
  }, [wantsPlay, inView, tabVisible]);

  return (
    <div className="relative">
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        aria-label={video.label}
        muted
        loop
        playsInline
        preload="metadata"
        className="aspect-video size-full object-cover"
      >
        {video.tracks?.map((t) => (
          <track key={t.src} kind="captions" src={t.src} srcLang={t.srcLang} label={t.label} default={t.default} />
        ))}
      </video>
      <button
        type="button"
        onClick={() => setChoice(!wantsPlay)}
        className={cn(
          "absolute bottom-3 end-3 inline-flex h-9 items-center gap-2 rounded-full border border-border bg-background/80 px-3 text-sm backdrop-blur-sm transition-colors duration-(--duration-instant) hover:bg-background",
          focus,
        )}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 fill-current">
          {wantsPlay ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M5 3l8 5-8 5z" />}
        </svg>
        {wantsPlay ? labels.pause : labels.play}
      </button>
    </div>
  );
}

function TiltFrame({ maxTilt, children }: { maxTilt: number; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [fine, setFine] = React.useState(false);
  const enabled = fine && !reduced;
  const rx = useSpring(useMotionValue(0), spring.gentle);
  const ry = useSpring(useMotionValue(0), spring.gentle);

  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    if (!enabled) {
      rx.set(0);
      ry.set(0);
    }
  }, [enabled, rx, ry]);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 2 * maxTilt);
    rx.set(-py * 2 * maxTilt);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div style={enabled ? { rotateX: rx, rotateY: ry, transformPerspective: 1000 } : undefined}>{children}</motion.div>
    </div>
  );
}

export function HeroDemo({
  variant = "video",
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  video,
  media,
  maxTilt = 8,
  logos,
  logosLabel,
  sparklesProps,
  marqueeProps,
  labels,
  className,
  children,
  ...props
}: HeroDemoProps) {
  const reduced = useReducedMotion();
  const [logosPaused, setLogosPaused] = React.useState(false);
  const l = {
    play: "Play video",
    pause: "Pause video",
    pauseLogos: "Pause logos",
    resumeLogos: "Resume logos",
    ...labels,
  };

  return (
    <section className={cn("relative isolate w-full overflow-hidden bg-background text-foreground", className)} {...props}>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
      >
        <Sparkles mode="background" density={60} color="var(--primary)" className="size-full" {...sparklesProps} />
      </div>

      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-6 pb-10 pt-16 text-center sm:pt-20 lg:pt-28">
        {eyebrow ? (
          <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground")}>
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
          <div style={step(3)} className={cn(enter, "flex flex-wrap justify-center gap-3 pt-2")}>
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

      <div className="mx-auto max-w-5xl px-6 pb-12">
        <div style={step(4)} className={enter}>
          {variant === "video" ? (
            video ? (
              <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-xl shadow-foreground/5">
                <DemoVideo video={video} labels={l} />
              </div>
            ) : null
          ) : (
            <TiltFrame maxTilt={maxTilt}>
              <div className="overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-xl shadow-foreground/5">{media}</div>
            </TiltFrame>
          )}
        </div>
      </div>

      {logos?.length ? (
        <div className="mx-auto max-w-5xl px-6 pb-16">
          {logosLabel ? <p className="mb-4 text-center text-sm text-muted-foreground">{logosLabel}</p> : null}
          <div
            data-paused={logosPaused}
            className="relative [&[data-paused=true]_*]:[animation-play-state:paused]!"
          >
            <Marquee speed={40} pauseOnHover repeat={4} fade {...marqueeProps}>
              {logos.map((logo) => {
                const mark = logo.node ?? logo.name;
                const cls = "inline-flex items-center whitespace-nowrap px-8 text-lg font-medium text-muted-foreground";
                return logo.href ? (
                  <a key={logo.name} href={logo.href} className={cn(cls, "transition-colors duration-(--duration-fast) hover:text-foreground", focus)}>
                    {mark}
                  </a>
                ) : (
                  <span key={logo.name} className={cls}>
                    {mark}
                  </span>
                );
              })}
            </Marquee>
          </div>
          {!reduced ? (
            <div className="mt-3 flex justify-center">
              <button
                type="button"
                aria-pressed={logosPaused}
                onClick={() => setLogosPaused((p) => !p)}
                className={cn("rounded-md px-2 py-1 text-xs text-muted-foreground transition-colors duration-(--duration-fast) hover:text-foreground", focus)}
              >
                {logosPaused ? l.resumeLogos : l.pauseLogos}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
