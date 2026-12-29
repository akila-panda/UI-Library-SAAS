"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface ErrorAction {
  label: string;
  /** Renders a link when set, otherwise a button. */
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
}

export interface ErrorPageProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** `404`: page not found. `500`: server error with a retry action. @default "404" */
  variant?: "404" | "500";
  /** Big status code. Defaults to the variant. */
  code?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Main action, e.g. "Back to home". */
  primaryAction?: ErrorAction;
  /** Secondary action, e.g. "Contact support" or "Try again". */
  secondaryAction?: ErrorAction;
  /** Error reference (500). Shown in a monospace line so users can quote it. */
  digest?: string;
  /** Extra content below the actions (search box, links…). */
  children?: React.ReactNode;
}

const defaults = {
  "404": { title: "Page not found", description: "The page you're looking for was moved, renamed or never existed." },
  "500": { title: "Something went wrong", description: "We hit an unexpected error on our side. It's been logged. Try again in a moment." },
} as const;

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Action({ a, primary }: { a: ErrorAction; primary?: boolean }) {
  const cls = cn(
    "inline-flex h-10 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors duration-(--duration-instant)", ring,
    primary ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-background hover:bg-muted",
  );
  return a.href ? <a href={a.href} onClick={a.onClick as React.MouseEventHandler<HTMLAnchorElement>} className={cls}>{a.label}</a>
    : <button type="button" onClick={a.onClick as React.MouseEventHandler<HTMLButtonElement>} className={cls}>{a.label}</button>;
}

export function ErrorPage({ variant = "404", code, title, description, primaryAction, secondaryAction, digest, children, className, ...props }: ErrorPageProps) {
  const reduce = useReducedMotion();
  const id = React.useId();
  const ref = React.useRef<HTMLElement>(null);
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, spring.gentle), sy = useSpring(py, spring.gentle);
  const [fine, setFine] = React.useState(false);
  React.useEffect(() => { setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches); }, []);

  const onMove = (e: React.PointerEvent) => {
    if (!fine || reduce || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set(e.clientX - r.left - 160);
    py.set(e.clientY - r.top - 160);
  };

  const text = code ?? variant;
  const copy = defaults[variant];

  return (
    <section ref={ref} onPointerMove={onMove} aria-labelledby={`${id}-t`}
      className={cn("relative isolate flex min-h-[28rem] w-full flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 text-center", className)} {...props}>
      {/* Static dot field, faded toward the edges */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--border)_1.25px,transparent_1.25px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_72%)]" />
      {/* Pointer glow: moves by transform only */}
      {fine && !reduce && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute start-0 top-0 -z-10 size-80 rounded-full bg-primary/15 blur-3xl" style={{ x: sx, y: sy }} />
      )}

      <p aria-hidden="true" className="flex text-[clamp(5rem,22vw,11rem)] font-bold leading-none tracking-tighter tabular-nums">
        {[...text].map((ch, i) => (
          <motion.span key={i} className="bg-linear-to-b from-foreground to-primary bg-clip-text text-transparent"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal * 2 }} animate={{ opacity: 1, y: 0 }}
            transition={reduce ? reducedTransition : { ...spring.gentle, delay: i * stagger.base * 2 }}>{ch}</motion.span>
        ))}
      </p>
      <span className="sr-only">Error {text}</span>

      <motion.div className="mt-6 max-w-md"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} animate={{ opacity: 1, y: 0 }}
        transition={reduce ? reducedTransition : { ...spring.gentle, delay: 0.2 }}>
        <h1 id={`${id}-t`} className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title ?? copy.title}</h1>
        <p className="mt-3 text-pretty text-muted-foreground">{description ?? copy.description}</p>
        {digest && <p className="mt-4 font-mono text-xs text-muted-foreground">Reference: <span className="select-all rounded bg-muted px-1.5 py-0.5 text-foreground">{digest}</span></p>}
        {(primaryAction || secondaryAction) && (
          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
            {primaryAction && <Action a={primaryAction} primary />}
            {secondaryAction && <Action a={secondaryAction} />}
          </div>
        )}
        {children && <div className="mt-8">{children}</div>}
      </motion.div>
    </section>
  );
}
