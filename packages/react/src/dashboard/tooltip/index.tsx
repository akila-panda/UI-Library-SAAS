"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

const variants = {
  default: { box: "border border-border bg-card text-foreground shadow-md shadow-foreground/10", arrow: "fill-card" },
  inverse: { box: "bg-foreground text-background shadow-md shadow-foreground/10", arrow: "fill-foreground" },
} as const;

/**
 * Scale + fade from the trigger side. The slide distance comes from `--distance-reveal`
 * (0px under reduced motion), so only the opacity fade remains there.
 */
const motionClasses = cn(
  "origin-(--radix-tooltip-content-transform-origin) ease-(--ease-enter)",
  "data-[state=delayed-open]:animate-in data-[state=instant-open]:animate-in data-[state=closed]:animate-out",
  "data-[state=delayed-open]:fade-in-0 data-[state=instant-open]:fade-in-0 data-[state=closed]:fade-out-0",
  "data-[state=delayed-open]:zoom-in-95 data-[state=instant-open]:zoom-in-95 data-[state=closed]:zoom-out-95",
  "data-[state=delayed-open]:duration-(--duration-fast) data-[state=instant-open]:duration-(--duration-fast) data-[state=closed]:duration-(--duration-instant)",
  "data-[side=top]:[--tw-enter-translate-y:calc(var(--distance-reveal)/2)] data-[side=bottom]:[--tw-enter-translate-y:calc(var(--distance-reveal)/-2)]",
  "data-[side=left]:[--tw-enter-translate-x:calc(var(--distance-reveal)/2)] data-[side=right]:[--tw-enter-translate-x:calc(var(--distance-reveal)/-2)]",
  "motion-reduce:[--tw-enter-scale:1] motion-reduce:[--tw-exit-scale:1] motion-reduce:[--tw-enter-translate-x:0px] motion-reduce:[--tw-enter-translate-y:0px]",
);

export interface TooltipProps
  extends Omit<React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>, "content" | "children"> {
  /** Tooltip content. Keep it short; it is not focusable or interactive. */
  content: React.ReactNode;
  /** The trigger. A single element receives the handlers; plain text is wrapped in a focusable span. */
  children: React.ReactNode;
  /** @default "top" */
  side?: "top" | "right" | "bottom" | "left";
  /** @default "center" */
  align?: "start" | "center" | "end";
  /** Delay before opening, in ms. @default 300 */
  delay?: number;
  /** @default "default" */
  variant?: keyof typeof variants;
  /** Show an arrow pointing at the trigger. @default true */
  arrow?: boolean;
  /** Distance from the trigger, in px. @default 8 */
  sideOffset?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Never show the tooltip. */
  disabled?: boolean;
}

/** Optional: share one delay group across many tooltips so neighbours open instantly. */
export const TooltipProvider = TooltipPrimitive.Provider;

export function Tooltip({
  content,
  children,
  side = "top",
  align = "center",
  delay = 300,
  variant = "default",
  arrow = true,
  sideOffset = 8,
  open,
  defaultOpen,
  onOpenChange,
  disabled = false,
  className,
  ...props
}: TooltipProps) {
  if (disabled || content == null || content === false) return <>{children}</>;
  const trigger = React.isValidElement(children) ? children : <span tabIndex={0}>{children}</span>;
  const v = variants[variant];

  return (
    <TooltipPrimitive.Provider delayDuration={delay} skipDelayDuration={delay}>
      <TooltipPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
        <TooltipPrimitive.Trigger asChild>{trigger}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={8}
            className={cn(
              "z-50 max-w-xs rounded-lg px-2.5 py-1.5 text-xs leading-snug text-balance will-change-[transform,opacity]",
              v.box,
              motionClasses,
              className,
            )}
            {...props}
          >
            {content}
            {arrow && <TooltipPrimitive.Arrow className={v.arrow} width={10} height={5} />}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
