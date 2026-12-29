"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";
import { NumberTicker } from "@/components/ui/number-ticker";

export interface HeroWaitlistPerson {
  name: string;
  /** Photo URL. Initials are shown when omitted. */
  src?: string;
}

export interface HeroWaitlistLabels {
  email: string;
  invalid: string;
  error: string;
  /** Shown while submitting. */
  submitting: string;
}

export interface HeroWaitlistProps extends Omit<React.ComponentProps<"section">, "title" | "onSubmit"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Called with the email. Throw or reject to show the error message. No backend is bundled. */
  onSubmit?: (email: string) => void | Promise<void>;
  /** @default "you@company.com" */
  placeholder?: string;
  /** @default "Join the waitlist" */
  submitLabel?: string;
  /** Number of people already on the list. Increases by one on success. */
  count?: number;
  /** Text after the count. @default "people already joined" */
  countLabel?: string;
  /** Avatars next to the count (decorative). */
  people?: HeroWaitlistPerson[];
  /** @default "You're on the list" */
  successTitle?: React.ReactNode;
  /** @default "We'll email you when your invite is ready." */
  successMessage?: React.ReactNode;
  /** Small print under the form. */
  note?: React.ReactNode;
  labels?: Partial<HeroWaitlistLabels>;
}

const defaultLabels: HeroWaitlistLabels = {
  email: "Email address",
  invalid: "Enter a valid email address.",
  error: "Something went wrong. Please try again.",
  submitting: "Joining…",
};

const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initials = (n: string) =>
  n
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function HeroWaitlist({
  eyebrow,
  title,
  description,
  onSubmit,
  placeholder = "you@company.com",
  submitLabel = "Join the waitlist",
  count,
  countLabel = "people already joined",
  people,
  successTitle = "You're on the list",
  successMessage = "We'll email you when your invite is ready.",
  note,
  labels: labelsProp,
  className,
  children,
  ...props
}: HeroWaitlistProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const reduced = useReducedMotion();
  const id = React.useId();
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">("idle");
  const [error, setError] = React.useState<string | null>(null);
  const [total, setTotal] = React.useState(count);
  const doneRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => setTotal(count), [count]);
  React.useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  async function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const value = email.trim();
    if (!emailRe.test(value)) return setError(labels.invalid);
    setError(null);
    setStatus("submitting");
    try {
      await onSubmit?.(value);
      setTotal((t) => (t === undefined ? t : t + 1));
      setStatus("success");
    } catch {
      setError(labels.error);
      setStatus("idle");
    }
  }

  const swap = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: reducedTransition }
    : {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1, transition: spring.playful },
        exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } },
      };

  return (
    <section
      className={cn(
        "relative isolate w-full overflow-hidden bg-background text-foreground",
        "before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--primary)_18%,transparent),transparent_60%)]",
        className,
      )}
      {...props}
    >
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-20 text-center sm:py-24 lg:py-32">
        {eyebrow ? (
          <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground")}>
            {eyebrow}
          </div>
        ) : null}
        <h1 style={step(1)} className={cn(enter, "text-balance text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl")}>
          {title}
        </h1>
        {description ? (
          <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
            {description}
          </p>
        ) : null}

        <div style={step(3)} className={cn(enter, "w-full max-w-md pt-2")}>
          <AnimatePresence mode="wait" initial={false}>
            {status === "success" ? (
              <motion.div
                key="done"
                ref={doneRef}
                tabIndex={-1}
                role="status"
                className="rounded-[var(--radius)] border border-border bg-card p-5 text-start outline-none focus-visible:outline-2 focus-visible:outline-ring"
                {...swap}
              >
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  </span>
                  <div>
                    <p className="font-medium">{successTitle}</p>
                    <p className="text-sm text-muted-foreground">{successMessage}</p>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" noValidate onSubmit={handle} className="text-start" {...swap}>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <label htmlFor={`${id}-email`} className="sr-only">
                    {labels.email}
                  </label>
                  <input
                    id={`${id}-email`}
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    required
                    value={email}
                    placeholder={placeholder}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    className="h-12 min-w-0 flex-1 rounded-lg border border-input bg-background px-4 text-base transition-colors duration-(--duration-instant) placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive"
                  />
                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    aria-busy={status === "submitting"}
                    className="h-12 shrink-0 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60"
                  >
                    {status === "submitting" ? labels.submitting : submitLabel}
                  </button>
                </div>
                <p id={`${id}-error`} role="alert" className="mt-2 min-h-5 text-sm text-destructive">
                  {error}
                </p>
              </motion.form>
            )}
          </AnimatePresence>
          {note ? <p className="mt-1 text-xs text-muted-foreground">{note}</p> : null}
        </div>

        {total !== undefined || people?.length ? (
          <div style={step(4)} className={cn(enter, "flex items-center gap-3 text-sm text-muted-foreground")}>
            {people?.length ? (
              <div aria-hidden="true" className="flex items-center">
                {people.slice(0, 5).map((p) => (
                  <span key={p.name} className="-ms-2 grid size-8 place-items-center overflow-hidden rounded-full border-2 border-background bg-muted text-xs font-medium text-foreground first:ms-0">
                    {p.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.src} alt="" className="size-full object-cover" />
                    ) : (
                      initials(p.name)
                    )}
                  </span>
                ))}
              </div>
            ) : null}
            {total !== undefined ? (
              <p>
                <span className="font-medium tabular-nums text-foreground">
                  <NumberTicker key={total} value={total} from={Math.max(0, total - 1)} duration={duration.slow} />
                </span>{" "}
                {countLabel}
              </p>
            ) : null}
          </div>
        ) : null}
        {children ? (
          <div style={step(5)} className={enter}>
            {children}
          </div>
        ) : null}
      </div>
    </section>
  );
}
