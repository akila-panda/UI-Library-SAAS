"use client";

import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { ease } from "@/lib/motion";

export interface NumberTickerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Final value. */
  value: number;
  /** Start value. */
  from?: number;
  /** Count duration in seconds. */
  duration?: number;
  /** Fraction digits. */
  decimals?: number;
  /** Text before the number. */
  prefix?: string;
  /** Text after the number. */
  suffix?: string;
  /** BCP 47 locale. Defaults to the browser locale. */
  locale?: string;
  /** Count only the first time it enters the viewport. */
  once?: boolean;
}

export function NumberTicker({
  value,
  from = 0,
  duration = 2,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale,
  once = true,
  className,
  ...props
}: NumberTickerProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const inView = useInView(ref, { once, amount: 0.5 });

  const fmt = React.useMemo(
    () => new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }),
    [locale, decimals],
  );
  const format = React.useCallback((v: number) => `${prefix}${fmt.format(v)}${suffix}`, [fmt, prefix, suffix]);
  const final = format(value);
  const [text, setText] = React.useState(final);

  React.useEffect(() => {
    if (reduced) {
      setText(final);
      return;
    }
    if (!inView) {
      setText(format(from));
      return;
    }
    const controls = animate(from, value, {
      duration,
      ease: ease.enter,
      onUpdate: (v) => setText(format(v)),
      onComplete: () => setText(final),
    });
    return () => controls.stop();
  }, [reduced, inView, from, value, duration, format, final]);

  return (
    <span ref={ref} role="img" aria-label={final} className={cn("inline-block tabular-nums", className)} {...props}>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}
