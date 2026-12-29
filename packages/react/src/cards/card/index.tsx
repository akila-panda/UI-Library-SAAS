"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

/* ── Skins ────────────────────────────────────────────────────────────────── */

export type CardSkin = "plain" | "elevated" | "outline" | "glass" | "soft" | "gradient-border" | "inset" | "brutal" | "editorial" | "halo" | "sketch";
export type CardInteraction = "none" | "lift" | "tilt" | "spotlight" | "press" | "glow";
export type CardState = "ready" | "loading" | "empty" | "error";

export const cardSkins: Record<CardSkin, string> = {
  plain: "bg-card text-card-foreground border border-border",
  elevated: "bg-card text-card-foreground border border-border/60 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_8px_24px_-12px_rgb(0_0_0/0.18)]",
  outline: "bg-transparent border border-border",
  glass: "bg-background/55 backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.12)]",
  soft: "bg-muted/60 text-foreground",
  "gradient-border":
    "border border-transparent [background:linear-gradient(var(--card),var(--card))_padding-box,linear-gradient(135deg,var(--primary),var(--chart-2),var(--ring))_border-box]",
  inset: "bg-muted/40 shadow-[inset_0_1px_3px_rgb(0_0_0/0.08)] border border-border/50",
  brutal: "bg-card border-2 border-foreground shadow-[5px_5px_0_var(--foreground)]",
  editorial: "bg-transparent border-t-2 border-foreground rounded-none",
  /** Frosted fill with a soft multi-colour rim and outer halo. */
  halo:
    "border border-transparent bg-[linear-gradient(color-mix(in_oklch,var(--card)_80%,transparent),color-mix(in_oklch,var(--card)_80%,transparent))_padding-box,conic-gradient(from_200deg,var(--chart-1),var(--primary),var(--chart-2),var(--chart-1))_border-box] backdrop-blur-xl shadow-[0_0_40px_-12px_color-mix(in_oklch,var(--primary)_45%,transparent)]",
  /** Hand-drawn outline (slightly irregular radius). */
  sketch: "bg-card border-2 border-foreground/80 [border-radius:255px_15px_225px_15px/15px_225px_15px_255px]",
};

const radius: Record<CardSkin, string> = { plain: "rounded-xl", elevated: "rounded-xl", outline: "rounded-xl", glass: "rounded-2xl", soft: "rounded-xl", "gradient-border": "rounded-xl", inset: "rounded-xl", brutal: "rounded-none", editorial: "rounded-none", halo: "rounded-2xl", sketch: "" };

/* ── Card ─────────────────────────────────────────────────────────────────── */

export interface CardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd"> {
  /** Visual style. @default "plain" */
  skin?: CardSkin;
  /** Pointer response. `tilt` and `spotlight` use fine pointers only. @default "none" */
  interaction?: CardInteraction;
  /** Loading shows a skeleton, empty and error show a message slot; content crossfades in when ready. @default "ready" */
  state?: CardState;
  /** Replaces the content while `state` is "empty" or "error". */
  stateContent?: React.ReactNode;
  /** Skeleton shown while loading. Defaults to three bars. */
  skeleton?: React.ReactNode;
  /** Briefly highlights the card (e.g. after a live update). Change the value to replay. */
  flash?: string | number;
  /** Render as the child element (a link, button) so the whole card is clickable. */
  asChild?: boolean;
  /** Max tilt for `tilt`, in degrees. @default 8 */
  maxTilt?: number;
}

/** Card surface with skins, pointer interactions, loading/empty/error states and a live-update flash. */
export function Card({ skin = "plain", interaction = "none", state = "ready", stateContent, skeleton, flash, asChild, maxTilt = 8, className, style, children, onPointerMove, onPointerLeave, ...props }: CardProps) {
  const reduce = usePrefersReducedMotion();
  const fine = useFinePointer();
  const tempo = useTempo();
  const live = !reduce && fine;
  const mx = useMotionValue(50);
  const my = useMotionValue(50);
  const rx = useSpring(0, pace(spring.gentle, tempo));
  const ry = useSpring(0, pace(spring.gentle, tempo));
  const spot = useMotionTemplate`radial-gradient(360px circle at ${mx}% ${my}%, color-mix(in oklch, var(--primary) 14%, transparent), transparent 65%)`;
  const glow = useMotionTemplate`radial-gradient(240px circle at ${mx}% ${my}%, var(--primary), transparent 70%)`;
  const Comp = asChild ? Slot : "div";

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (!live || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - b.left) / b.width;
    const py = (e.clientY - b.top) / b.height;
    mx.set(px * 100);
    my.set(py * 100);
    if (interaction === "tilt") {
      rx.set((0.5 - py) * maxTilt * 2);
      ry.set((px - 0.5) * maxTilt * 2);
    }
  };
  const leave = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(e);
    rx.set(0);
    ry.set(0);
  };

  const interactive = {
    none: "",
    lift: "transition-[transform,box-shadow] duration-(--duration-base) ease-(--ease-standard) hover:-translate-y-1 hover:shadow-[0_16px_40px_-16px_rgb(0_0_0/0.3)] motion-reduce:hover:translate-y-0",
    tilt: "",
    spotlight: "",
    press: "transition-transform duration-(--duration-instant) active:scale-[0.98] motion-reduce:active:scale-100",
    glow: "",
  }[interaction];

  return (
    <div className="group/card relative [perspective:900px]">
      {interaction === "glow" && live && (
        <motion.div aria-hidden="true" className={cn("pointer-events-none absolute -inset-px opacity-0 blur-[2px] transition-opacity duration-(--duration-base) group-hover/card:opacity-100", radius[skin])} style={{ background: glow }} />
      )}
      <motion.div style={interaction === "tilt" && live ? { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" } : undefined} className="relative h-full">
        <Comp
          data-state={state}
          aria-busy={state === "loading" || undefined}
          className={cn("relative block h-full overflow-hidden p-5", radius[skin], cardSkins[skin], interactive, asChild && "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", className)}
          style={style}
          onPointerMove={move}
          onPointerLeave={leave}
          {...props}
        >
          {interaction === "spotlight" && live && (
            <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-(--duration-base) group-hover/card:opacity-100" style={{ background: spot }} />
          )}
          {flash !== undefined && <Flash k={flash} reduce={reduce} />}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={state}
              className="relative h-full"
              initial={{ opacity: 0, filter: reduce ? "none" : "blur(4px)" }}
              animate={{ opacity: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0 }}
              transition={pace({ duration: state === "ready" ? duration.base : duration.fast, ease: ease.standard }, tempo)}
            >
              {state === "loading" ? (skeleton ?? <CardSkeleton />) : state === "ready" ? children : (stateContent ?? <CardMessage state={state} />)}
            </motion.div>
          </AnimatePresence>
        </Comp>
      </motion.div>
    </div>
  );
}

function Flash({ k, reduce }: { k: string | number; reduce: boolean }) {
  const first = React.useRef(true);
  React.useEffect(() => {
    first.current = false;
  }, []);
  if (reduce) return null;
  return (
    <motion.span
      key={k}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-primary/10"
      initial={{ opacity: first.current ? 0 : 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: ease.exit }}
    />
  );
}

/* ── Slots ────────────────────────────────────────────────────────────────── */

export function CardHeader({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-3 flex items-start justify-between gap-3", className)} {...p} />;
}
export function CardTitle({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-sm font-medium text-foreground", className)} {...p} />;
}
export function CardDescription({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-muted-foreground", className)} {...p} />;
}
export function CardContent({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(className)} {...p} />;
}
export function CardFooter({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex items-center gap-2 border-t border-border/60 pt-3 text-xs text-muted-foreground", className)} {...p} />;
}
/** Full-bleed media at the top of the card (cancels the card padding). Zooms slightly on hover. */
export function CardMedia({ className, children, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("-mx-5 -mt-5 mb-4 overflow-hidden [&>*]:transition-transform [&>*]:duration-(--duration-slow) [&>*]:ease-(--ease-standard) group-hover/card:[&>*]:scale-[1.03] motion-reduce:[&>*]:transition-none", className)} {...p}>
      {children}
    </div>
  );
}

/** Shimmering placeholder bars. */
export function CardSkeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3", className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="block h-3 rounded-md bg-[linear-gradient(90deg,var(--muted)_0%,color-mix(in_oklch,var(--muted)_50%,var(--background))_50%,var(--muted)_100%)] bg-[length:200%_100%] motion-safe:animate-[card-sk_calc(1.4s/var(--tempo,1))_ease-in-out_infinite]"
          style={{ width: i === 0 ? "40%" : i === lines - 1 ? "60%" : "85%", height: i === 1 ? 24 : 12 }}
        />
      ))}
      <style>{"@keyframes card-sk{from{background-position:100% 0}to{background-position:-100% 0}}"}</style>
    </div>
  );
}

function CardMessage({ state }: { state: CardState }) {
  return (
    <div role={state === "error" ? "alert" : "status"} className="flex h-full min-h-20 flex-col items-center justify-center gap-1 text-center text-sm">
      <span className={cn("font-medium", state === "error" && "text-destructive")}>{state === "error" ? "Couldn't load" : "No data yet"}</span>
      <span className="text-xs text-muted-foreground">{state === "error" ? "Try again in a moment." : "It will appear here once there is activity."}</span>
    </div>
  );
}
