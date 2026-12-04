"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const defaultColors = ["var(--primary)", "var(--ring)", "var(--chart-1)", "var(--chart-2)"];

const slots = [
  { name: "a", pos: "-top-[20%] -start-[10%] size-[70%]" },
  { name: "b", pos: "top-[10%] -end-[15%] size-[65%]" },
  { name: "c", pos: "-bottom-[25%] start-[20%] size-[70%]" },
  { name: "d", pos: "top-[30%] start-[30%] size-[50%]" },
  { name: "e", pos: "-bottom-[10%] end-[5%] size-[55%]" },
] as const;

const css = `
.ui-aurora-layer{animation-timing-function:var(--ease-standard);animation-iteration-count:infinite;animation-direction:alternate;will-change:transform}
.ui-aurora-a{animation-name:ui-aurora-a}.ui-aurora-b{animation-name:ui-aurora-b}
.ui-aurora-c{animation-name:ui-aurora-c}.ui-aurora-d{animation-name:ui-aurora-d}.ui-aurora-e{animation-name:ui-aurora-e}
[data-aurora-paused="true"] .ui-aurora-layer{animation-play-state:paused}
@keyframes ui-aurora-a{to{transform:translate3d(25%,15%,0) scale(1.1)}}
@keyframes ui-aurora-b{to{transform:translate3d(-20%,20%,0) scale(0.9)}}
@keyframes ui-aurora-c{to{transform:translate3d(15%,-25%,0) scale(1.15)}}
@keyframes ui-aurora-d{to{transform:translate3d(-25%,-10%,0) scale(1.2)}}
@keyframes ui-aurora-e{to{transform:translate3d(-15%,-20%,0) scale(0.85)}}
@media (prefers-reduced-motion:reduce){.ui-aurora-layer{animation:none!important}}
`;

export interface AuroraBackgroundProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 3–5 CSS colours. Defaults to theme tokens. */
  colors?: string[];
  /** Seconds per full loop. */
  speed?: number;
  /** Gradient falloff, 0–1. Higher is softer. */
  softness?: number;
  /** Overall strength, 0–1. */
  intensity?: number;
  /** Content rendered above the aurora. */
  children?: React.ReactNode;
}

export function AuroraBackground({
  colors = defaultColors,
  speed = 20,
  softness = 0.6,
  intensity = 0.5,
  className,
  children,
  ...props
}: AuroraBackgroundProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const core = Math.round((1 - Math.min(Math.max(softness, 0), 1)) * 50);

  return (
    <div
      ref={ref}
      data-aurora-paused={!(inView && tabVisible)}
      className={cn("relative isolate overflow-hidden bg-background", className)}
      {...props}
    >
      <style>{css}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[calc(var(--aurora-i)*0.6)] dark:opacity-(--aurora-i)"
        style={{ "--aurora-i": intensity } as React.CSSProperties}
      >
        {colors.slice(0, 5).map((c, i) => (
          <div
            key={i}
            data-aurora-layer
            className={cn("ui-aurora-layer absolute rounded-full", `ui-aurora-${slots[i].name}`, slots[i].pos)}
            style={{
              background: `radial-gradient(closest-side, ${c} ${core}%, transparent 100%)`,
              animationDuration: `${speed / 2}s`,
              animationDelay: `${-(i * speed) / 10}s`,
            }}
          />
        ))}
      </div>
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
