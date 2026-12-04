"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const PALETTE = ["var(--primary)", "var(--ring)", "var(--chart-5)"];

/* background-position is allowed here: text-sized area (docs/DEV.md exception). */
const CSS = `
.ui-gt{color:var(--primary)}
@supports ((-webkit-background-clip:text) or (background-clip:text)){
.ui-gt{background-image:linear-gradient(90deg,var(--ui-gt-stops));background-size:100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}}
.ui-gt[data-animate="true"]{background-size:200% 100%;animation:ui-gt var(--ui-gt-speed) linear infinite}
.ui-gt[data-animate="true"]:dir(rtl){animation-direction:reverse}
.ui-gt[data-paused="true"]{animation-play-state:paused}
@keyframes ui-gt{from{background-position:0% 50%}to{background-position:100% 50%}}
`;

export interface GradientTextProps extends React.HTMLAttributes<HTMLElement> {
  /** Any CSS colours, including `var(--token)`. Defaults to the brand palette. */
  colors?: string[];
  /** Animate the gradient. Always static under reduced motion. */
  animate?: boolean;
  /** Seconds per loop. */
  speed?: number;
  /** Element to render. */
  as?: "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";
}

export function GradientText({
  colors = PALETTE,
  animate = true,
  speed = 8,
  as = "span",
  className,
  style,
  children,
  ...props
}: GradientTextProps) {
  const Comp = as as React.ElementType;
  const ref = React.useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const run = animate && !reduced;
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!run || !el) return;
    let inView = true;
    let visible = !document.hidden;
    const sync = () => setPaused(!(inView && visible));
    const io = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      sync();
    });
    io.observe(el);
    const onVis = () => {
      visible = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [run]);

  const stops = (run ? [...colors, colors[0]] : colors).join(", ");

  return (
    <>
      <style>{CSS}</style>
      <Comp
        ref={ref}
        data-animate={run}
        data-paused={paused}
        className={cn("ui-gt", className)}
        style={{ "--ui-gt-stops": stops, "--ui-gt-speed": `${Math.max(1, speed)}s`, ...style } as React.CSSProperties}
        {...props}
      >
        {children}
      </Comp>
    </>
  );
}
