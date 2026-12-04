"use client";

import * as React from "react";
import { AnimatePresence, animate, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { useInView, usePrefersReducedMotion } from "@/lib/hooks";
import { duration as durations, ease, reduced, spring, stagger } from "@/lib/motion";

/** Shortest gap between two screen reader announcements of a live value, in ms. */
const ANNOUNCE_GAP = 5000;

export interface NumberTickerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Final value. Later changes animate from the value on screen. */
  value: number;
  /** Start value of the first count. */
  from?: number;
  /** First count duration in seconds. */
  duration?: number;
  /** Duration of later changes in seconds. */
  changeDuration?: number;
  /** Fraction digits. Defaults to 0, or to the `format` default when `format` is set. */
  decimals?: number;
  /** Text before the number. */
  prefix?: string;
  /** Text after the number. */
  suffix?: string;
  /** BCP 47 locale. Defaults to the runtime locale; set it for server rendering. */
  locale?: string;
  /** Count only the first time it enters the viewport. */
  once?: boolean;
  /** `count` runs through the values; `odometer` slides each digit. @default "count" */
  variant?: "count" | "odometer";
  /** `Intl.NumberFormat` options: currency, percent, compact, signDisplay and so on. */
  format?: Intl.NumberFormatOptions;
  /** Direction the odometer digits travel. Defaults to the direction of the change. */
  direction?: "up" | "down";
  /** Tint and arrow after each change. @default false */
  flash?: boolean;
}

export function NumberTicker({
  value,
  from = 0,
  duration = 2,
  changeDuration = durations.slow,
  decimals,
  prefix = "",
  suffix = "",
  locale,
  once = true,
  variant = "count",
  format,
  direction,
  flash = false,
  className,
  ...props
}: NumberTickerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const prefersReduced = usePrefersReducedMotion();
  const inView = useInView(ref, { once, amount: 0.5 });

  const formatKey = JSON.stringify(format ?? null);
  const formatter = React.useMemo(() => {
    const options = JSON.parse(formatKey) as Intl.NumberFormatOptions | null;
    const digits = decimals ?? (options ? undefined : 0);
    return new Intl.NumberFormat(locale, {
      ...(digits === undefined ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits }),
      ...options,
    });
  }, [locale, decimals, formatKey]);
  const toText = (n: number) => `${prefix}${formatter.format(n)}${suffix}`;
  const final = toText(value);

  // The server and the first client paint show the final value.
  const [frame, setFrame] = React.useState({ n: value, instant: true });
  const onScreen = React.useRef(value);
  const played = React.useRef(false);

  React.useEffect(() => {
    const jump = () => {
      onScreen.current = value;
      setFrame({ n: value, instant: true });
    };
    if (prefersReduced) return jump();
    if (!inView) {
      // Off screen, show the current value; never rewind to `from`.
      if (!once) played.current = false;
      return jump();
    }
    const first = !played.current;
    const start = first ? from : onScreen.current;
    if (start === value) return jump();

    if (variant === "odometer") {
      if (!first) {
        onScreen.current = value;
        setFrame({ n: value, instant: false });
        return;
      }
      setFrame({ n: start, instant: true });
      const id = requestAnimationFrame(() => {
        played.current = true;
        onScreen.current = value;
        setFrame({ n: value, instant: false });
      });
      return () => cancelAnimationFrame(id);
    }

    const controls = animate(start, value, {
      duration: first ? duration : changeDuration,
      ease: ease.enter,
      onUpdate: (n) => {
        played.current = true;
        onScreen.current = n;
        setFrame({ n, instant: false });
      },
      onComplete: () => {
        onScreen.current = value;
        setFrame({ n: value, instant: false });
      },
    });
    return () => controls.stop();
  }, [prefersReduced, inView, once, value, from, duration, changeDuration, variant]);

  // Changes of `value` after mount drive the flash and the announcement.
  const previous = React.useRef(value);
  const [change, setChange] = React.useState<{ id: number; up: boolean } | null>(null);
  React.useEffect(() => {
    if (previous.current === value) return;
    const up = value > previous.current;
    previous.current = value;
    setChange((c) => ({ id: (c?.id ?? 0) + 1, up }));
  }, [value]);

  const [announcement, setAnnouncement] = React.useState("");
  const lastAnnounced = React.useRef(-ANNOUNCE_GAP);
  const settled = frame.n === value;
  const changed = change !== null;
  React.useEffect(() => {
    if (!changed || !settled) return;
    const wait = Math.max(0, lastAnnounced.current + ANNOUNCE_GAP - performance.now());
    const id = window.setTimeout(() => {
      lastAnnounced.current = performance.now();
      setAnnouncement(final);
    }, wait);
    return () => window.clearTimeout(id);
  }, [changed, settled, final]);

  const up = direction ? direction === "up" : (change?.up ?? value >= from);
  const flashTransition = prefersReduced
    ? { duration: reduced.duration, ease: reduced.ease }
    : { duration: durations.slow, ease: ease.exit };

  let content: React.ReactNode;
  if (variant === "odometer") {
    const chars = Array.from(toText(frame.n));
    content = (
      <span dir="ltr" data-ticker-odometer className="inline-flex whitespace-pre">
        {chars.map((char, i) => {
          // Keyed from the end, so each place value keeps its identity as the number grows.
          const place = chars.length - 1 - i;
          const delay = Math.min(place, stagger.maxItems) * stagger.base;
          return (
            <span key={place} className="relative inline-block overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false} custom={{ up, instant: frame.instant }}>
                <motion.span
                  key={char}
                  className="inline-block"
                  custom={{ up, instant: frame.instant }}
                  variants={{
                    enter: (c: { up: boolean; instant: boolean }) => (c.instant ? { y: "0%", opacity: 1 } : { y: c.up ? "100%" : "-100%", opacity: 0 }),
                    show: { y: "0%", opacity: 1 },
                    exit: (c: { up: boolean; instant: boolean }) => ({
                      y: c.instant ? "0%" : c.up ? "-100%" : "100%",
                      opacity: 0,
                      transition: c.instant ? { duration: 0 } : { ...spring.snappy, delay },
                    }),
                  }}
                  initial="enter"
                  animate="show"
                  exit="exit"
                  transition={frame.instant ? { duration: 0 } : { ...spring.snappy, delay }}
                >
                  {char}
                </motion.span>
              </AnimatePresence>
              {!frame.instant && /\p{Nd}/u.test(char) && (
                <motion.span
                  key={`line-${char}`}
                  className="absolute inset-x-0 bottom-0 h-px bg-primary"
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  transition={{ duration: durations.slow, ease: ease.exit, delay }}
                />
              )}
            </span>
          );
        })}
      </span>
    );
  } else {
    content = toText(frame.n);
  }

  return (
    <>
      <span ref={ref} role="img" aria-label={final} className={cn("relative inline-block tabular-nums", className)} {...props}>
        {flash && change && (
          <motion.span
            key={change.id}
            aria-hidden="true"
            data-ticker-flash={change.up ? "up" : "down"}
            className={cn("pointer-events-none absolute inset-0 rounded-sm", change.up ? "bg-chart-3/25" : "bg-destructive/25")}
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={flashTransition}
          />
        )}
        {/* An invisible copy of the final value reserves its width. */}
        <span
          aria-hidden="true"
          data-final={final}
          className="relative inline-grid before:invisible before:col-start-1 before:row-start-1 before:whitespace-pre before:content-[attr(data-final)]"
        >
          <span className="col-start-1 row-start-1 whitespace-pre">{content}</span>
        </span>
        {flash && (
          <span aria-hidden="true" data-ticker-arrow className="ms-1 inline-block w-[1em] text-center text-[0.6em]">
            {change ? (change.up ? "▲" : "▼") : null}
          </span>
        )}
      </span>
      <span aria-live="polite" aria-atomic="true" data-ticker-live className="sr-only">
        {announcement}
      </span>
    </>
  );
}
