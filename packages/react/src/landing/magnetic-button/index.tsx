"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

const variants = {
  solid: "bg-foreground text-background hover:bg-foreground/90",
  outline: "border border-foreground/20 bg-transparent hover:bg-foreground/5",
  ghost: "bg-transparent hover:bg-foreground/5",
} as const;

const sizes = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
} as const;

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Pull strength, 0–1. */
  strength?: number;
  /** Activation radius around the button, in px. */
  radius?: number;
  asChild?: boolean;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}

export function MagneticButton({
  strength = 0.3,
  radius = 120,
  asChild = false,
  variant = "solid",
  size = "md",
  className,
  children,
  ...props
}: MagneticButtonProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = React.useState(false);
  const enabled = finePointer && !reduced;

  const x = useSpring(useMotionValue(0), spring.gentle);
  const y = useSpring(useMotionValue(0), spring.gentle);
  const labelX = useTransform(x, (v) => v * 0.5);
  const labelY = useTransform(y, (v) => v * 0.5);

  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  React.useEffect(() => {
    if (!enabled) {
      x.set(0);
      y.set(0);
      return;
    }
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < radius + Math.max(r.width, r.height) / 2;
      x.set(inside ? dx * strength : 0);
      y.set(inside ? dy * strength : 0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, radius, strength, x, y]);

  const Comp = asChild ? Slot : "button";

  return (
    <motion.span ref={ref} className="inline-block" style={enabled ? { x, y } : undefined}>
      <Comp
        className={cn(
          "inline-flex items-center justify-center rounded-lg font-medium transition-colors duration-(--duration-instant)",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-50",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <motion.span className="inline-flex items-center gap-2" style={enabled ? { x: labelX, y: labelY } : undefined}>
            {children}
          </motion.span>
        )}
      </Comp>
    </motion.span>
  );
}
