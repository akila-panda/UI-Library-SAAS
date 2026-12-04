"use client";

import * as React from "react";
import { motion, useReducedMotion, useScroll } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring } from "@/lib/motion";

export interface TimelineItem {
  /** Date or period label, e.g. "Mar 2026". */
  date: string;
  title: string;
  content: React.ReactNode;
}

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Entries, oldest to newest (or any order you like). */
  items: TimelineItem[];
  /** "left": one column, line at the start edge. "alternate": zig-zag around a centre line from `md` up. @default "left" */
  align?: "left" | "alternate";
  /** Dates stick while their entry is on screen. @default true */
  sticky?: boolean;
}

export function Timeline({ items, align = "left", sticky = true, className, ...props }: TimelineProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const alternate = align === "alternate";

  return (
    <div ref={ref} className={cn("relative", className)} {...props}>
      {/* Track + progress line (decorative). Only transform animates. */}
      <div
        aria-hidden="true"
        className={cn("absolute inset-y-0 start-[0.4375rem] w-px bg-border", alternate && "md:start-[calc(50%-0.5px)]")}
      >
        <motion.div className="h-full origin-top bg-primary" style={{ scaleY: reducedMotion ? 1 : scrollYProgress }} />
      </div>

      <ol className="relative m-0 list-none p-0">
        {items.map((item, i) => (
          <motion.li
            key={`${item.date}-${i}`}
            className={cn("relative pb-12 ps-8 last:pb-0", alternate && "md:grid md:grid-cols-2 md:gap-x-16 md:ps-0")}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={reducedMotion ? reduced : spring.gentle}
          >
            <span
              aria-hidden="true"
              className={cn(
                "absolute start-0 top-1.5 size-[0.9375rem] rounded-full border-2 border-primary bg-background",
                alternate && "md:start-[calc(50%-0.46875rem)]",
              )}
            />
            <div className={cn(alternate && (i % 2 === 0 ? "md:col-start-1 md:text-end" : "md:col-start-2"))}>
              <span className={cn("block bg-background py-1 text-sm font-medium tabular-nums text-muted-foreground", sticky && "sticky top-4 z-10")}>
                {item.date}
              </span>
              <h3 className="mt-1 text-lg font-semibold tracking-tight text-foreground">{item.title}</h3>
              <div className="mt-2 text-sm text-muted-foreground">{item.content}</div>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
