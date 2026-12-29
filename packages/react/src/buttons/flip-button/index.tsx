"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { animate, motion, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, spring } from "@/lib/motion";
import { buttonShapes, buttonSizes, buttonVariants, pace, useTempo } from "@/components/ui/animated-button";
import type { ButtonShape, ButtonSize, ButtonVariant } from "@/components/ui/animated-button";

export type FlipDirection = "top" | "bottom" | "left" | "right";

/** Bouncy face spring: swings past the end, then settles. */
const FACE = { type: "spring", stiffness: 280, damping: 20 } as const;

interface FlipContext {
  flipped: boolean;
  from: FlipDirection;
  isVertical: boolean;
  reduce: boolean;
  tempo: number;
}
const Ctx = React.createContext<FlipContext | null>(null);

/** `{ flipped, from, isVertical }` inside a FlipButton. */
export function useFlipButton() {
  const c = React.useContext(Ctx);
  if (!c) throw new Error("useFlipButton must be used inside <FlipButton>");
  return c;
}

export interface FlipButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Side the back face arrives from. @default "top" */
  from?: FlipDirection;
  variant?: ButtonVariant;
  size?: ButtonSize;
  shape?: ButtonShape;
  /** Scale while pressed. @default 0.97 */
  tapScale?: number;
  /** Controlled flip state (e.g. flip after an action instead of on hover). */
  flipped?: boolean;
  asChild?: boolean;
}

/** Hover or focus flips the button over to its back face. Faces share one grid cell, so the button takes the larger face's size. */
export function FlipButton({ from = "top", variant = "solid", size = "md", shape, tapScale = 0.97, flipped: controlled, asChild, className, children, onPointerEnter, onPointerLeave, onFocus, onBlur, onPointerDown, ...props }: FlipButtonProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [hover, setHover] = React.useState(false);
  const flipped = controlled ?? hover;
  const scale = useMotionValue(1);
  const Comp = asChild ? Slot : "button";
  const press = (down: boolean) => !reduce && animate(scale, down ? tapScale : 1, pace(spring.snappy, tempo));

  return (
    <Ctx.Provider value={{ flipped, from, isVertical: from === "top" || from === "bottom", reduce, tempo }}>
      <motion.span className="inline-block [perspective:600px]" style={{ scale }}>
        <Comp
          data-flipped={flipped || undefined}
          className={cn(
            "inline-grid place-items-center overflow-hidden font-medium whitespace-nowrap [transform-style:preserve-3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-50",
            buttonVariants[variant],
            buttonSizes[size],
            buttonShapes[shape ?? "rounded"],
            className,
          )}
          onPointerEnter={(e: React.PointerEvent<HTMLButtonElement>) => {
            onPointerEnter?.(e);
            if (e.pointerType === "mouse") setHover(true);
          }}
          onPointerLeave={(e: React.PointerEvent<HTMLButtonElement>) => {
            onPointerLeave?.(e);
            setHover(false);
          }}
          onFocus={(e: React.FocusEvent<HTMLButtonElement>) => {
            onFocus?.(e);
            if (e.target.matches(":focus-visible")) setHover(true);
          }}
          onBlur={(e: React.FocusEvent<HTMLButtonElement>) => {
            onBlur?.(e);
            setHover(false);
          }}
          onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
            onPointerDown?.(e);
            if (e.button !== 0) return;
            press(true);
            window.addEventListener("pointerup", () => press(false), { once: true });
          }}
          {...props}
        >
          {children}
        </Comp>
      </motion.span>
    </Ctx.Provider>
  );
}

function Face({ back, className, children, transition }: { back: boolean; className?: string; children: React.ReactNode; transition?: object }) {
  const { flipped, from, isVertical, reduce, tempo } = useFlipButton();
  const shown = back ? flipped : !flipped;
  // The back face waits on the `from` side; the front leaves toward the opposite side.
  const sign = (from === "top" || from === "left" ? -1 : 1) * (back ? 1 : -1);
  const axis = isVertical ? "rotateX" : "rotateY";
  const slide = isVertical ? "y" : "x";
  const hidden = reduce ? { opacity: 0 } : { opacity: 0, [axis]: (isVertical ? -90 : 90) * sign, [slide]: `${50 * sign}%` };
  const visible = reduce ? { opacity: 1 } : { opacity: 1, [axis]: 0, [slide]: "0%" };
  return (
    <motion.span
      aria-hidden={!shown || undefined}
      className={cn("col-start-1 row-start-1 inline-flex items-center justify-center gap-2 [backface-visibility:hidden]", className)}
      initial={false}
      animate={shown ? visible : hidden}
      transition={reduce ? { duration: duration.fast } : pace({ ...FACE, ...transition }, tempo)}
    >
      {children}
    </motion.span>
  );
}

export function FlipButtonFront(props: { className?: string; children: React.ReactNode; transition?: object }) {
  return <Face back={false} {...props} />;
}

export function FlipButtonBack(props: { className?: string; children: React.ReactNode; transition?: object }) {
  return <Face back {...props} />;
}
