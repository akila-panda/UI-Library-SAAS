"use client";

import * as React from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import type { Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, stagger as staggerToken } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

export type TextAnimatePreset = "fade" | "blur" | "slide-up" | "slide-down" | "blur-up" | "scale" | "roll" | "wave" | "pop";
export type TextAnimateBy = "char" | "word" | "line";
export type TextAnimateTrigger = "mount" | "in-view";

/** Each preset: hidden and shown states. Transforms and opacity only (filter for blur). */
const PRESETS: Record<TextAnimatePreset, { hidden: Record<string, number | string>; show: Record<string, number | string> }> = {
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
  blur: { hidden: { opacity: 0, filter: "blur(8px)" }, show: { opacity: 1, filter: "blur(0px)" } },
  "slide-up": { hidden: { opacity: 0, y: "0.6em" }, show: { opacity: 1, y: 0 } },
  "slide-down": { hidden: { opacity: 0, y: "-0.6em" }, show: { opacity: 1, y: 0 } },
  "blur-up": { hidden: { opacity: 0, y: "0.4em", filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } },
  scale: { hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1 } },
  roll: { hidden: { opacity: 0, rotateX: -90, y: "0.3em" }, show: { opacity: 1, rotateX: 0, y: 0 } },
  wave: { hidden: { opacity: 0, y: "0.5em", rotate: 8 }, show: { opacity: 1, y: 0, rotate: 0 } },
  pop: { hidden: { opacity: 0, scale: 0.3 }, show: { opacity: 1, scale: 1 } },
};

export interface TextAnimateProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** The text. Plain string so it can be split; the full string stays the accessible name. */
  children: string;
  /** Split unit. @default "word" */
  by?: TextAnimateBy;
  /** @default "blur-up" */
  preset?: TextAnimatePreset;
  /** Your own variants (`hidden`, `show`, optional `exit`). Wins over `preset`. */
  variants?: Variants;
  /** When to play. @default "in-view" */
  trigger?: TextAnimateTrigger;
  /** Play once or every time it enters view. @default true */
  once?: boolean;
  /** Set false to play the exit; true to (re)enter. @default true */
  show?: boolean;
  /** Seconds before the first piece. @default 0 */
  delay?: number;
  /** Seconds between pieces. Defaults per unit (char 0.02, word 0.04, line 0.08). */
  stagger?: number;
  /** Seconds per piece. @default 0.4 */
  pieceDuration?: number;
  /** Playback speed multiplier (stacks with the tempo provider). @default 1 */
  speed?: number;
  /** Element to render. @default "span" */
  as?: React.ElementType;
  /** Class for each piece. */
  pieceClassName?: string;
  onAnimationComplete?: () => void;
}

function split(text: string, by: TextAnimateBy): string[] {
  if (by === "line") return text.split("\n");
  if (by === "word") return text.split(/(\s+)/).filter(Boolean);
  return Array.from(text); // keeps emoji and surrogate pairs whole
}

/** Animates text per character, word or line with presets or your own variants. */
export function TextAnimate({
  children,
  by = "word",
  preset = "blur-up",
  variants,
  trigger = "in-view",
  once = true,
  show = true,
  delay = 0,
  stagger,
  pieceDuration = duration.slow,
  speed = 1,
  as: Tag = "span",
  className,
  pieceClassName,
  onAnimationComplete,
  ...props
}: TextAnimateProps) {
  const ref = React.useRef<HTMLElement>(null);
  const inView = useInView(ref, { once, margin: "0px 0px -10% 0px" });
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo() * Math.max(0.1, speed);
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const pieces = split(children, by);
  const count = by === "char" ? Array.from(children.replace(/\s+/g, "")).length : pieces.filter((x) => !/^\s+$/.test(x)).length;
  const gap = stagger ?? (by === "char" ? 0.02 : by === "word" ? staggerToken.base : 0.08);
  const p = reduce ? PRESETS.fade : PRESETS[preset];
  const v: Variants = variants ?? {
    hidden: p.hidden,
    show: (i: number) => ({ ...p.show, transition: pace({ duration: reduce ? duration.fast : pieceDuration, ease: preset === "pop" ? ([0.34, 1.56, 0.64, 1] as [number, number, number, number]) : ease.enter, delay: delay + (reduce ? 0 : i * gap) }, tempo) }),
    exit: (i: number) => ({ ...p.hidden, transition: pace({ duration: duration.fast, ease: ease.exit, delay: reduce ? 0 : (count - 1 - i) * gap * 0.5 }, tempo) }),
  };
  const playing = show && (trigger === "mount" || inView);
  const last = count - 1;

  // Before hydration the text renders plainly, so it is readable without JS and never flashes hidden on the server.
  if (!mounted) {
    return (
      <Tag ref={ref} className={className} {...props}>
        {children}
      </Tag>
    );
  }

  return (
    <Tag ref={ref} aria-label={children} className={cn(by === "line" && "flex flex-col", className)} style={{ perspective: preset === "roll" ? 600 : undefined }} {...props}>
      <AnimatePresence initial>
        {show && (
          <motion.span key="text" aria-hidden="true" className={by === "line" ? "contents" : undefined} initial="hidden" animate={playing ? "show" : "hidden"} exit="exit">
            {(() => {
              let n = -1;
              const piece = (text: string) => {
                const i = ++n;
                return (
                  <motion.span
                    key={i}
                    custom={i}
                    variants={v}
                    className={cn("inline-block whitespace-pre", by === "line" && "block", pieceClassName)}
                    onAnimationComplete={i === last ? (def) => def === "show" && onAnimationComplete?.() : undefined}
                  >
                    {text}
                  </motion.span>
                );
              };
              // Characters are grouped per word so lines never break mid-word.
              return (by === "char" ? children.split(/(\s+)/).filter(Boolean) : pieces).map((chunk, k) =>
                /^\s+$/.test(chunk) ? (
                  <span key={`s${k}`}>{chunk}</span>
                ) : by === "char" ? (
                  <span key={`w${k}`} className="inline-block whitespace-nowrap">
                    {Array.from(chunk).map(piece)}
                  </span>
                ) : (
                  piece(chunk)
                ),
              );
            })()}
          </motion.span>
        )}
      </AnimatePresence>
    </Tag>
  );
}
