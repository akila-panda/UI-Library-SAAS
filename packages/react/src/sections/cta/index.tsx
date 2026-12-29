"use client";

import * as React from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface CtaAction {
  /** Button text. */
  label: React.ReactNode;
  /** Renders a link when set, a button otherwise. */
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface CtaProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** Layout. "banner" is a full-width band, "card" a centred panel. @default "banner" */
  variant?: "banner" | "card";
  /** Backdrop art. "wavy" draws soft layered waves, "dots" a faded dot field. @default "dots" */
  background?: "wavy" | "dots" | "none";
  /** Small label above the title. */
  eyebrow?: React.ReactNode;
  /** Main message. */
  title: React.ReactNode;
  /** Supporting sentence. */
  description?: React.ReactNode;
  /** Primary call to action. It gets the magnetic pull on fine pointers. */
  primaryAction: CtaAction;
  /** Quieter second action. */
  secondaryAction?: CtaAction;
  /** Heading element. @default "h2" */
  as?: "h1" | "h2" | "h3" | "h4";
}

function useReveal() {
  const ref = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const item = (i = 0) => ({
    initial: false as const,
    animate: shown ? { opacity: 1, y: 0 } : reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    transition: reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });
  return { ref, item, shown, reducedMotion };
}

function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const [fine, setFine] = React.useState(false);
  const x = useSpring(useMotionValue(0), spring.gentle);
  const y = useSpring(useMotionValue(0), spring.gentle);
  const enabled = fine && !reducedMotion;

  React.useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(mq.matches);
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
      const r = ref.current?.getBoundingClientRect();
      if (!r) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.hypot(dx, dy) < 120 + Math.max(r.width, r.height) / 2;
      x.set(near ? dx * 0.3 : 0);
      y.set(near ? dy * 0.3 : 0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [enabled, x, y]);

  return (
    <motion.span ref={ref} className="inline-block" style={enabled ? { x, y } : undefined}>
      {children}
    </motion.span>
  );
}

function Dots() {
  const id = React.useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full opacity-20 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]">
      <defs>
        <pattern id={id} width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const waves = [
  { d: "M0 52C140 12 290 92 440 52S740 12 880 52 1000 72 1000 72V120H0Z", o: "opacity-[0.07]" },
  { d: "M0 72C160 36 300 104 470 70S760 34 900 74 1000 84 1000 84V120H0Z", o: "opacity-[0.1]" },
  { d: "M0 92C150 64 310 116 480 90S770 62 910 94 1000 100 1000 100V120H0Z", o: "opacity-[0.14]" },
];

function Waves({ shown, reducedMotion }: { shown: boolean; reducedMotion: boolean | null }) {
  const [rtl, setRtl] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => setRtl(!!ref.current && getComputedStyle(ref.current).direction === "rtl"), []);
  const from = reducedMotion ? { opacity: 0 } : { opacity: 0, x: (rtl ? -1 : 1) * distance.reveal * 2 };
  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 overflow-hidden">
      {waves.map((w, i) => (
        <motion.svg
          key={w.d}
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          className={cn("absolute inset-0 size-full fill-current", w.o)}
          initial={false}
          animate={shown ? { opacity: 1, x: 0 } : from}
          transition={reducedMotion ? reduced : { ...spring.gentle, delay: i * stagger.base * 2 }}
        >
          <path d={w.d} />
        </motion.svg>
      ))}
    </div>
  );
}

/** Call-to-action section as a full-width banner or a centred card, with a dot or wave backdrop and a magnetic primary button. */
export function Cta({
  variant = "banner",
  background = "dots",
  eyebrow,
  title,
  description,
  primaryAction,
  secondaryAction,
  as: Heading = "h2",
  className,
  ...props
}: CtaProps) {
  const { ref, item, shown, reducedMotion } = useReveal();
  const banner = variant === "banner";
  const btn =
    "inline-flex h-11 items-center justify-center rounded-lg px-6 text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  const primary = banner ? "bg-primary-foreground text-primary hover:bg-primary-foreground/90" : "bg-primary text-primary-foreground hover:bg-primary/90";
  const secondary = banner ? "border border-primary-foreground/30 hover:bg-primary-foreground/10" : "border border-border hover:bg-muted";

  const action = (a: CtaAction, cls: string) =>
    a.href ? (
      <a href={a.href} onClick={a.onClick} className={cn(btn, cls)}>{a.label}</a>
    ) : (
      <button type="button" onClick={a.onClick} className={cn(btn, cls)}>{a.label}</button>
    );

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden",
        banner ? "bg-primary text-primary-foreground" : "mx-auto max-w-4xl rounded-[calc(var(--radius)+0.5rem)] border border-border bg-card text-card-foreground",
        className,
      )}
      {...props}
    >
      <div className={cn("absolute inset-0 -z-10", banner ? "text-primary-foreground" : "text-primary")}>
        {background === "dots" && <Dots />}
        {background === "wavy" && <Waves shown={shown} reducedMotion={reducedMotion} />}
      </div>
      <div
        ref={ref}
        className={cn(
          "mx-auto flex flex-col gap-8",
          banner ? "max-w-6xl px-6 py-14 md:flex-row md:items-center md:justify-between md:py-16" : "items-center px-6 py-14 text-center md:px-16 md:py-20",
        )}
      >
        <div className={cn("flex max-w-2xl flex-col gap-3", !banner && "items-center")}>
          {eyebrow && (
            <motion.p {...item(0)} className={cn("text-sm font-medium", banner ? "text-primary-foreground/80" : "text-primary")}>
              {eyebrow}
            </motion.p>
          )}
          <motion.div {...item(1)}>
            <Heading className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>
          </motion.div>
          {description && (
            <motion.p {...item(2)} className={cn("text-pretty md:text-lg", banner ? "text-primary-foreground/80" : "text-muted-foreground")}>
              {description}
            </motion.p>
          )}
        </div>
        <motion.div {...item(3)} className="flex flex-wrap items-center gap-3">
          <Magnetic>{action(primaryAction, primary)}</Magnetic>
          {secondaryAction && action(secondaryAction, secondary)}
        </motion.div>
      </div>
    </section>
  );
}
