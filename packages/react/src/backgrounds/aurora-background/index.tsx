"use client";

import * as React from "react";
import { animate } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

const defaultColors = ["var(--primary)", "var(--ring)", "var(--chart-1)", "var(--chart-2)"];

type Variant = "aurora" | "rays" | "mesh";

const slots: Record<Variant, readonly string[]> = {
  aurora: [
    "-top-[20%] -start-[10%] size-[70%]",
    "top-[10%] -end-[15%] size-[65%]",
    "-bottom-[25%] start-[20%] size-[70%]",
    "top-[30%] start-[30%] size-[50%]",
    "-bottom-[10%] end-[5%] size-[55%]",
  ],
  rays: [
    "-top-[80%] start-[8%] h-[160%] w-[22%]",
    "-top-[80%] start-[28%] h-[150%] w-[16%]",
    "-top-[80%] start-[44%] h-[170%] w-[26%]",
    "-top-[80%] end-[22%] h-[145%] w-[14%]",
    "-top-[80%] end-[4%] h-[160%] w-[20%]",
  ],
  mesh: [
    "-top-[40%] -start-[30%] size-[100%]",
    "-top-[40%] -end-[30%] size-[100%]",
    "-bottom-[50%] -start-[20%] size-[100%]",
    "-bottom-[50%] -end-[20%] size-[100%]",
    "top-[0%] start-[10%] size-[80%]",
  ],
};

const masks = {
  none: undefined,
  radial: "radial-gradient(ellipse at center, var(--foreground) 30%, transparent 80%)",
  top: "linear-gradient(to bottom, transparent 0%, var(--foreground) 60%)",
  bottom: "linear-gradient(to top, transparent 0%, var(--foreground) 60%)",
} as const;

/** Static tiled noise that breaks up gradient banding. */
const grainImage = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='160' height='160' filter='url(#n)'/></svg>",
)}")`;

/** Furthest a layer travels toward the pointer or a call to action, as a share of the host size. */
const LEAN = 0.07;
const CTA_LEAN = 0.08;
const CTA = "[data-aurora-cta]";

const css = `
.ui-aurora-layer{animation-timing-function:var(--ease-standard);animation-iteration-count:infinite;animation-direction:alternate;will-change:transform}
.ui-aurora-a{animation-name:ui-aurora-a}.ui-aurora-b{animation-name:ui-aurora-b}
.ui-aurora-c{animation-name:ui-aurora-c}.ui-aurora-d{animation-name:ui-aurora-d}.ui-aurora-e{animation-name:ui-aurora-e}
.ui-aurora-ray-0,.ui-aurora-ray-2,.ui-aurora-ray-4{animation-name:ui-aurora-ray-a}.ui-aurora-ray-1,.ui-aurora-ray-3{animation-name:ui-aurora-ray-b}
.ui-aurora-mesh-0,.ui-aurora-mesh-3{animation-name:ui-aurora-mesh-a}.ui-aurora-mesh-1,.ui-aurora-mesh-2,.ui-aurora-mesh-4{animation-name:ui-aurora-mesh-b}
[data-aurora-paused="true"] .ui-aurora-layer{animation-play-state:paused}
@keyframes ui-aurora-a{to{transform:translate3d(25%,15%,0) scale(1.1)}}
@keyframes ui-aurora-b{to{transform:translate3d(-20%,20%,0) scale(0.9)}}
@keyframes ui-aurora-c{to{transform:translate3d(15%,-25%,0) scale(1.15)}}
@keyframes ui-aurora-d{to{transform:translate3d(-25%,-10%,0) scale(1.2)}}
@keyframes ui-aurora-e{to{transform:translate3d(-15%,-20%,0) scale(0.85)}}
@keyframes ui-aurora-ray-a{from{opacity:.55}to{transform:translate3d(30%,0,0) scaleX(1.25);opacity:1}}
@keyframes ui-aurora-ray-b{from{opacity:1}to{transform:translate3d(-35%,0,0) scaleX(.8);opacity:.5}}
@keyframes ui-aurora-mesh-a{to{transform:translate3d(10%,8%,0) scale(1.08)}}
@keyframes ui-aurora-mesh-b{to{transform:translate3d(-9%,-7%,0) scale(.94)}}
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
  /** Look: drifting blobs, light beams from the top, or a slow gradient mesh. @default "aurora" */
  variant?: Variant;
  /** The layer nearest the pointer drifts toward it. Fine pointers only. @default false */
  interactive?: boolean;
  /** Static noise overlay that reduces banding. @default false */
  grain?: boolean;
  /** Fades the light into the surface. "top" and "bottom" vanish toward that edge. @default "none" */
  mask?: keyof typeof masks;
  /** Content rendered above the aurora. Mark the main button with `data-aurora-cta` to draw the light to it. */
  children?: React.ReactNode;
}

export function AuroraBackground({
  colors = defaultColors,
  speed = 20,
  softness = 0.6,
  intensity = 0.5,
  variant = "aurora",
  interactive = false,
  grain = false,
  mask = "none",
  className,
  children,
  onPointerMove,
  onPointerOver,
  onPointerOut,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: AuroraBackgroundProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const active = useActive(ref, { initial: true });
  const reducedMotion = usePrefersReducedMotion();
  const tempo = useTempo();
  const finePointer = useFinePointer();
  const leaned = React.useRef<HTMLElement | null>(null);
  const onCta = React.useRef(false);

  const rest = React.useCallback(() => {
    if (leaned.current) animate(leaned.current, { x: 0, y: 0 }, { duration: duration.slow, ease: ease.standard });
    leaned.current = null;
  }, []);

  /** Moves the layer closest to the point a short way toward it. */
  const leanTo = (clientX: number, clientY: number, share: number, toCta: boolean) => {
    const host = ref.current;
    if (!host || reducedMotion || !active) return;
    const box = host.getBoundingClientRect();
    let layer = leaned.current;
    let dx = 0;
    let dy = 0;
    let best = Infinity;
    host.querySelectorAll<HTMLElement>("[data-aurora-lean]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const x = clientX - (r.left + r.width / 2);
      const y = clientY - (r.top + r.height / 2);
      const d = Math.hypot(x, y);
      if (d < best) {
        best = d;
        layer = el;
        dx = x;
        dy = y;
      }
    });
    if (!layer) return;
    if (leaned.current !== layer) rest();
    leaned.current = layer;
    const length = Math.hypot(dx, dy) || 1;
    const travel = Math.min(length, share * Math.min(box.width, box.height));
    animate(
      layer,
      { x: (dx / length) * travel, y: (dy / length) * travel },
      toCta ? { duration: duration.slow, ease: ease.standard } : spring.gentle,
    );
  };

  const enterCta = (target: EventTarget) => {
    const cta = (target as Element).closest(CTA);
    if (!cta) return;
    const r = cta.getBoundingClientRect();
    onCta.current = true;
    leanTo(r.left + r.width / 2, r.top + r.height / 2, CTA_LEAN, true);
  };

  const leaveCta = (target: EventTarget, next: EventTarget | null) => {
    const cta = (target as Element).closest(CTA);
    if (!cta || cta.contains(next as Node | null)) return;
    onCta.current = false;
    rest();
  };

  React.useEffect(() => {
    if (!active || reducedMotion) rest();
  }, [active, reducedMotion, rest]);

  const core = Math.round((1 - Math.min(Math.max(softness, 0), 1)) * 50);

  return (
    <div
      ref={ref}
      data-aurora-paused={!active}
      data-variant={variant}
      className={cn("relative isolate overflow-hidden bg-background", className)}
      onPointerMove={(e) => {
        onPointerMove?.(e);
        if (interactive && finePointer && !onCta.current) leanTo(e.clientX, e.clientY, LEAN, false);
      }}
      onPointerOver={(e) => {
        onPointerOver?.(e);
        enterCta(e.target);
      }}
      onPointerOut={(e) => {
        onPointerOut?.(e);
        leaveCta(e.target, e.relatedTarget);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        onCta.current = false;
        rest();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        enterCta(e.target);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        leaveCta(e.target, e.relatedTarget);
      }}
      {...props}
    >
      <style>{css}</style>
      <div
        aria-hidden="true"
        data-aurora-light
        className="pointer-events-none absolute inset-0 -z-10 opacity-[calc(var(--aurora-i)*0.5)] dark:opacity-(--aurora-i)"
        style={{ "--aurora-i": intensity, maskImage: masks[mask] } as React.CSSProperties}
      >
        {colors.slice(0, 5).map((c, i) => (
          <div key={i} data-aurora-lean className={cn("absolute", slots[variant][i])}>
            <div
              data-aurora-layer
              className={cn(
                "ui-aurora-layer size-full rounded-full",
                variant === "aurora" ? `ui-aurora-${"abcde"[i]}` : `ui-aurora-${variant === "rays" ? "ray" : "mesh"}-${i}`,
              )}
              style={{
                background: `radial-gradient(closest-side, ${c} ${core}%, transparent 100%)`,
                animationDuration: `${(variant === "mesh" ? speed : speed / 2) / tempo}s`,
                animationDelay: `${-(i * speed) / 10}s`,
              }}
            />
          </div>
        ))}
      </div>
      {grain && (
        <div
          aria-hidden="true"
          data-aurora-grain
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
          style={{ backgroundImage: grainImage }}
        />
      )}
      {children && <div className="relative z-10">{children}</div>}
    </div>
  );
}
