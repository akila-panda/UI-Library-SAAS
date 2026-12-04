"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

/** Scripts animated as whole words (no letter splitting). */
const WORD_LEVEL = /[֐-ࣿ぀-ヿ㐀-鿿가-힯]/;

type Animation = "flip" | "fade" | "blur" | "slide";

const unitVariants: Record<Animation, Variants> = {
  flip: {
    enter: { opacity: 0, y: distance.reveal, rotateX: -60, filter: "blur(8px)" },
    show: { opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -distance.reveal, rotateX: 60, filter: "blur(8px)" },
  },
  fade: { enter: { opacity: 0 }, show: { opacity: 1 }, exit: { opacity: 0 } },
  blur: {
    enter: { opacity: 0, filter: "blur(8px)" },
    show: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(8px)" },
  },
  slide: {
    enter: { opacity: 0, y: distance.reveal },
    show: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -distance.reveal },
  },
};

export interface FlipWordsProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Words to rotate through. */
  words: string[];
  /** Time each word is shown, in ms. */
  interval?: number;
  /** Transition style. */
  animation?: Animation;
  /** Extra classes for the visible word (colour, gradient, etc.). */
  highlightClassName?: string;
}

export function FlipWords({
  words,
  interval = 2500,
  animation = "flip",
  highlightClassName,
  className,
  ...props
}: FlipWordsProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [inView, setInView] = React.useState(true);
  const [tabVisible, setTabVisible] = React.useState(true);
  const [held, setHeld] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    setRtl(getComputedStyle(el).direction === "rtl");
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const active = inView && tabVisible && !held && words.length > 1;
  React.useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % words.length), interval);
    return () => clearInterval(id);
  }, [active, interval, words.length]);

  const word = words[index % words.length] ?? "";
  const byWord = rtl || WORD_LEVEL.test(word);
  const units = byWord ? [word] : Array.from(word);
  const v = unitVariants[animation];

  const parentVariants: Variants = { enter: {}, show: {}, exit: {} };
  const unit: Variants = {
    enter: v.enter,
    show: (i: number) => ({
      ...v.show,
      transition: { duration: duration.base, ease: [...ease.enter], delay: Math.min(i, stagger.maxItems) * stagger.base },
    }),
    exit: { ...v.exit, transition: { duration: duration.fast, ease: [...ease.exit] } },
  };

  return (
    <span
      ref={rootRef}
      aria-live="polite"
      className={cn("inline-block", className)}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      {...props}
    >
      <span className="sr-only">{words.join(", ")}</span>
      {prefersReduced ? (
        <span aria-hidden="true" data-flip-word className={cn("inline-block whitespace-nowrap", highlightClassName)}>
          {word}
        </span>
      ) : (
        <motion.span
          aria-hidden="true"
          layout
          transition={spring.snappy}
          className="relative inline-block"
          style={{ perspective: "600px" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={word}
              layout="position"
              data-flip-word
              className={cn("inline-block whitespace-nowrap", highlightClassName)}
              variants={parentVariants}
              initial="enter"
              animate="show"
              exit="exit"
            >
              {units.map((u, i) => (
                <motion.span key={i} custom={i} variants={unit} className="inline-block whitespace-pre">
                  {u === " " ? " " : u}
                </motion.span>
              ))}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </span>
  );
}
