"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const CSS = `
@keyframes ui-mq-x{to{transform:translate3d(calc(-100% - var(--ui-mq-gap)),0,0)}}
@keyframes ui-mq-x-rtl{to{transform:translate3d(calc(100% + var(--ui-mq-gap)),0,0)}}
@keyframes ui-mq-y{to{transform:translate3d(0,calc(-100% - var(--ui-mq-gap)),0)}}
.ui-mq-track{animation-name:ui-mq-x;animation-duration:var(--ui-mq-speed);animation-timing-function:linear;animation-iteration-count:infinite;animation-direction:var(--ui-mq-dir)}
.ui-mq-track[data-axis="y"]{animation-name:ui-mq-y}
.ui-mq:dir(rtl) .ui-mq-track[data-axis="x"]{animation-name:ui-mq-x-rtl}
.ui-mq[data-paused="true"] .ui-mq-track{animation-play-state:paused}
@media (hover:hover) and (pointer:fine){
.ui-mq[data-pause-hover="true"]:hover .ui-mq-track{animation-play-state:paused}}
.ui-mq[data-pause-hover="true"]:focus-within .ui-mq-track{animation-play-state:paused}
`;

const INTERACTIVE = 'a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])';

export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Scroll direction. Horizontal directions flip automatically in RTL. */
  direction?: "left" | "right" | "up" | "down";
  /** Seconds per loop. */
  speed?: number;
  /** Pause while hovered (fine pointers) or focused. */
  pauseOnHover?: boolean;
  /** Number of copies of the content. */
  repeat?: number;
  /** Fade the edges with a mask. */
  fade?: boolean;
  /** Space between items and copies (CSS length). */
  gap?: string;
  /** Force the pause button on or off. Default: shown when content is interactive. */
  showPauseButton?: boolean;
  pauseLabel?: string;
  playLabel?: string;
}

export function Marquee({
  direction = "left",
  speed = 40,
  pauseOnHover = true,
  repeat = 4,
  fade = true,
  gap = "1rem",
  showPauseButton,
  pauseLabel = "Pause",
  playLabel = "Play",
  className,
  children,
  style,
  ...props
}: MarqueeProps) {
  const reduced = useReducedMotion();
  const vertical = direction === "up" || direction === "down";
  const reverse = direction === "right" || direction === "down";
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [userPaused, setUserPaused] = React.useState(false);
  const [inView, setInView] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [interactive, setInteractive] = React.useState(false);

  React.useEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    setInteractive(!!el.querySelector(`.ui-mq-track:first-of-type ${INTERACTIVE.split(",").join(",.ui-mq-track:first-of-type ")}`));
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [children, reduced]);

  const vars = { "--ui-mq-gap": gap } as React.CSSProperties;

  if (reduced) {
    return (
      <div
        tabIndex={0}
        className={cn(
          "flex gap-(--ui-mq-gap) focus-visible:outline-2 focus-visible:outline-ring",
          vertical ? "flex-col overflow-y-auto" : "flex-row overflow-x-auto",
          className,
        )}
        style={{ ...vars, ...style }}
        {...props}
      >
        {children}
      </div>
    );
  }

  const maskDir = vertical ? "to bottom" : "to right";
  const mask = fade
    ? `linear-gradient(${maskDir}, transparent, currentColor 10%, currentColor 90%, transparent)`
    : undefined;
  const hasButton = showPauseButton ?? interactive;
  const paused = userPaused || !inView || !tabVisible;

  return (
    <div className={cn("relative", className)} style={style} {...props}>
      <style>{CSS}</style>
      <div
        ref={innerRef}
        className={cn("ui-mq flex size-full gap-(--ui-mq-gap) overflow-hidden", vertical ? "flex-col" : "flex-row")}
        data-paused={paused}
        data-pause-hover={pauseOnHover}
        style={{
          ...vars,
          "--ui-mq-speed": `${Math.max(1, speed)}s`,
          "--ui-mq-dir": reverse ? "reverse" : "normal",
          maskImage: mask,
          WebkitMaskImage: mask,
        } as React.CSSProperties}
      >
        {Array.from({ length: Math.max(2, repeat) }, (_, i) => (
          <div
            key={i}
            data-axis={vertical ? "y" : "x"}
            aria-hidden={i > 0 ? true : undefined}
            inert={i > 0 ? true : undefined}
            className={cn(
              "ui-mq-track flex shrink-0 justify-around gap-(--ui-mq-gap)",
              vertical ? "min-h-full flex-col" : "min-w-full flex-row",
            )}
          >
            {children}
          </div>
        ))}
      </div>
      {hasButton && (
        <button
          type="button"
          aria-pressed={userPaused}
          onClick={() => setUserPaused((p) => !p)}
          className="absolute end-2 top-2 z-10 rounded-md border border-border bg-background/80 px-2 py-1 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {userPaused ? playLabel : pauseLabel}
        </button>
      )}
    </div>
  );
}
