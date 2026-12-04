"use client";

import * as React from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, useDirection, usePrefersReducedMotion, useResizeObserver } from "@/lib/hooks";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

/** Scripts animated as whole words (no letter splitting): Hebrew to Arabic, kana, CJK, Hangul. */
const WORD_LEVEL = /[֐-ࣿ぀-ヿ㐀-鿿가-힯]/;

/** How long the live region keeps its text before it is cleared, in ms. */
const ANNOUNCE_MS = 1000;

type Animation = "flip" | "fade" | "blur" | "slide" | "morph" | "typewriter";

const unitVariants: Record<Exclude<Animation, "morph" | "typewriter">, Variants> = {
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
    enter: { opacity: 0, y: distance.reveal, filter: "blur(4px)" },
    show: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -distance.reveal, filter: "blur(4px)" },
  },
};

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter().segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

const defaultLabel = (word: React.ReactNode) => (typeof word === "string" || typeof word === "number" ? String(word) : "");

export interface FlipWordsProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Words to rotate through. Strings or any node. */
  words: React.ReactNode[];
  /** Time each word is shown, in ms. */
  interval?: number;
  /** Transition style. `morph` and `typewriter` need string words; other nodes slide. */
  animation?: Animation;
  /** Extra classes for the visible word (colour, gradient, etc.). */
  highlightClassName?: string;
  /** Rotation runs only while `true`. @default true */
  trigger?: boolean;
  /** Called after the word changes. */
  onIndexChange?: (index: number) => void;
  /** Pause on hover and focus; tap toggles on touch. @default true */
  pauseOnHover?: boolean;
  /** Pause off screen and in hidden tabs. @default true */
  pauseWhenHidden?: boolean;
  /** `max` reserves the longest word's width, so surrounding text never moves. @default "auto" */
  width?: "auto" | "max";
  /** Text for screen readers. Needed when a word is not a string. */
  getLabel?: (word: React.ReactNode, index: number) => string;
}

export function FlipWords({
  words,
  interval = 2500,
  animation = "flip",
  highlightClassName,
  trigger = true,
  onIndexChange,
  pauseOnHover = true,
  pauseWhenHidden = true,
  width = "auto",
  getLabel = defaultLabel,
  className,
  onPointerEnter,
  onPointerLeave,
  onPointerUp,
  onPointerDown,
  onKeyDown,
  onFocus,
  onBlur,
  ...props
}: FlipWordsProps) {
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const slotRef = React.useRef<HTMLSpanElement>(null);
  const wordRef = React.useRef<HTMLSpanElement | null>(null);
  const setWordRef = React.useCallback((el: HTMLSpanElement | null) => {
    if (el) wordRef.current = el;
  }, []);

  const prefersReduced = usePrefersReducedMotion();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  const still = mounted && prefersReduced;

  const inViewAndVisible = useActive(rootRef);
  const rtl = useDirection(rootRef) === "rtl";
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [tapped, setTapped] = React.useState(false);
  const held = pauseOnHover && (hovered || focused || tapped);
  // A tap or click focuses the element; only keyboard focus may hold the rotation.
  const pointerFocus = React.useRef(false);

  const count = words.length;
  const [step, setStep] = React.useState(0);
  const index = count ? step % count : 0;
  const word = words[index];
  const label = count ? getLabel(word, index) : "";
  const text = typeof word === "string" ? word : null;

  const running = trigger && count > 1 && !held && (!pauseWhenHidden || inViewAndVisible);
  const typing = animation === "typewriter" && text !== null && !still;
  const parts = text === null ? [] : graphemes(text);
  const byWord = rtl || text === null || WORD_LEVEL.test(text);
  const typed = byWord ? [text ?? ""] : parts;

  // Typewriter progress. `null` means the whole word, so the first paint is complete.
  const [shown, setShown] = React.useState<number | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  const length = shown ?? typed.length;

  React.useEffect(() => {
    if (!running) return;
    const tick = stagger.base * 1000;
    let id: number;
    if (!typing) {
      id = window.setTimeout(() => setStep((s) => s + 1), interval);
    } else if (deleting) {
      id = window.setTimeout(() => {
        if (length > 0) {
          setShown(length - 1);
        } else {
          setDeleting(false);
          setStep((s) => s + 1);
          setShown(0);
        }
      }, tick);
    } else if (length < typed.length) {
      id = window.setTimeout(() => setShown(length + 1), tick * 2);
    } else {
      id = window.setTimeout(() => setDeleting(true), interval);
    }
    return () => window.clearTimeout(id);
  }, [running, typing, deleting, length, typed.length, interval, step]);

  const changeRef = React.useRef(onIndexChange);
  changeRef.current = onIndexChange;
  const previous = React.useRef(index);
  React.useEffect(() => {
    if (previous.current === index) return;
    previous.current = index;
    changeRef.current?.(index);
  }, [index]);

  // Announce a word once it has settled, and only while it is seen and not held.
  const [announcement, setAnnouncement] = React.useState("");
  const announced = React.useRef(0);
  const settled = !typing || (!deleting && length === typed.length);
  const audible = !held && inViewAndVisible;
  React.useEffect(() => {
    if (!settled || !audible || announced.current === step) return;
    const settle = still || typing ? 0 : (duration.base + stagger.maxItems * stagger.base) * 1000;
    const say = window.setTimeout(() => {
      announced.current = step;
      setAnnouncement(label);
    }, settle);
    return () => window.clearTimeout(say);
  }, [settled, audible, step, label, still, typing]);
  React.useEffect(() => {
    if (!announcement) return;
    const clear = window.setTimeout(() => setAnnouncement(""), ANNOUNCE_MS);
    return () => window.clearTimeout(clear);
  }, [announcement]);

  // Measured underline (width="max"): scales to the current word.
  const slot = useResizeObserver(slotRef);
  const [ratio, setRatio] = React.useState(0);
  React.useEffect(() => {
    if (width !== "max" || !wordRef.current || !slotRef.current?.offsetWidth) return;
    setRatio(Math.min(1, wordRef.current.offsetWidth / slotRef.current.offsetWidth));
  }, [width, slot.width, step, length, still]);

  const mode: Animation = (animation === "morph" || animation === "typewriter") && text === null ? "slide" : animation;
  const v = unitVariants[mode === "morph" || mode === "typewriter" ? "slide" : mode];
  const unit: Variants = {
    enter: v.enter,
    show: (i: number) => ({
      ...v.show,
      transition: { duration: duration.base, ease: [...ease.enter], delay: Math.min(i, stagger.maxItems) * stagger.base },
    }),
    exit: { ...v.exit, transition: { duration: duration.fast, ease: [...ease.exit] } },
  };

  const wordClass = cn("inline-block whitespace-nowrap", highlightClassName);

  // Sizers are built like the visible word (one box per letter), so both measure the same width.
  const sizerOf = (w: React.ReactNode) => {
    if (typeof w !== "string" || rtl || WORD_LEVEL.test(w) || animation === "typewriter") {
      return <span className="inline-block whitespace-pre">{w}</span>;
    }
    return (
      <span className={animation === "morph" ? "inline-flex" : "inline-block"}>
        {graphemes(w).map((g, j) => (
          <span key={j} className="inline-block whitespace-pre">
            {g}
          </span>
        ))}
      </span>
    );
  };

  let content: React.ReactNode;
  if (still) {
    content = (
      <span data-flip-word className={wordClass}>
        <span ref={setWordRef} className="inline-block">{word}</span>
      </span>
    );
  } else if (typing) {
    content = (
      <span data-flip-word className={wordClass}>
        <span ref={setWordRef} className="inline-block whitespace-pre">{typed.slice(0, length).join("")}</span>
        <span
          data-flip-caret
          className={cn(
            "ms-0.5 inline-block h-[1em] w-px translate-y-[0.15em] animate-pulse bg-primary motion-reduce:animate-none",
            !running && "[animation-play-state:paused]",
          )}
        />
      </span>
    );
  } else if (mode === "morph" && !byWord) {
    const seen = new Map<string, number>();
    content = (
      <span data-flip-word className={wordClass}>
        <span ref={setWordRef} className="relative inline-flex">
          <AnimatePresence mode="popLayout" initial={false}>
            {parts.map((g) => {
              const nth = seen.get(g) ?? 0;
              seen.set(g, nth + 1);
              return (
                <motion.span
                  key={`${g}-${nth}`}
                  layout="position"
                  className="inline-block whitespace-pre"
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(4px)", transition: { duration: duration.fast, ease: ease.exit } }}
                  transition={spring.snappy}
                >
                  {g}
                </motion.span>
              );
            })}
          </AnimatePresence>
        </span>
      </span>
    );
  } else {
    const units: React.ReactNode[] = byWord || mode === "morph" ? [word] : parts;
    content = (
      <motion.span layout={width === "auto"} transition={spring.snappy} className="relative inline-block" style={{ perspective: "600px" }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={index}
            layout="position"
            data-flip-word
            className={wordClass}
            variants={{ enter: {}, show: {}, exit: {} }}
            initial="enter"
            animate="show"
            exit="exit"
          >
            <span ref={setWordRef} className="inline-block">
              {units.map((u, i) => (
                <motion.span key={i} custom={i} variants={unit} className="inline-block whitespace-pre">
                  {u}
                </motion.span>
              ))}
            </span>
          </motion.span>
        </AnimatePresence>
      </motion.span>
    );
  }

  return (
    <span
      ref={rootRef}
      data-flip-root
      data-paused={!running}
      tabIndex={pauseOnHover && count > 1 ? 0 : undefined}
      className={cn("inline-block rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", className)}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        if (e.pointerType !== "touch") setHovered(true);
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        if (e.pointerType !== "touch") setHovered(false);
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        if (e.pointerType === "touch") setTapped((t) => !t);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        pointerFocus.current = true;
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        pointerFocus.current = false;
      }}
      onFocus={(e) => {
        onFocus?.(e);
        if (!pointerFocus.current && e.target.matches(":focus-visible")) setFocused(true);
      }}
      onBlur={(e) => {
        onBlur?.(e);
        if (!e.currentTarget.contains(e.relatedTarget)) {
          pointerFocus.current = false;
          setFocused(false);
          setTapped(false);
        }
      }}
      {...props}
    >
      <span className="sr-only">{words.map((w, i) => getLabel(w, i)).join(", ")}</span>
      <span aria-live="polite" aria-atomic="true" data-flip-live className="sr-only">{announcement}</span>
      <span ref={slotRef} aria-hidden="true" data-flip-slot className={cn("relative", width === "max" ? "inline-grid justify-items-start" : "inline-block")}>
        {width === "max" &&
          words.map((w, i) => (
            <span key={i} data-flip-sizer className={cn("invisible col-start-1 row-start-1", wordClass)}>
              {sizerOf(w)}
            </span>
          ))}
        <span className={cn("inline-block", width === "max" && "col-start-1 row-start-1")}>{content}</span>
        {width === "max" && (
          <motion.span
            data-flip-underline
            className="absolute inset-x-0 bottom-0 h-px origin-left bg-primary rtl:origin-right"
            initial={false}
            animate={{ scaleX: ratio }}
            transition={still ? { duration: 0 } : spring.snappy}
          />
        )}
      </span>
    </span>
  );
}
