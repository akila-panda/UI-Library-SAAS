"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useForm, type FieldErrors, type Resolver } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface WaitlistProps extends Omit<React.ComponentProps<"section">, "title" | "onSubmit"> {
  /** `inline`: a card with copy beside the form. `page`: a full-height centred page. @default "inline" */
  variant?: "inline" | "page";
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Small pill above the title. */
  eyebrow?: React.ReactNode;
  /** Logo or name pinned to the top (page variant). */
  brand?: React.ReactNode;
  /** Small print under the form, e.g. a privacy note. */
  footnote?: React.ReactNode;
  /** Visually hidden label of the email field. @default "Email address" */
  label?: string;
  /** @default "you@example.com" */
  placeholder?: string;
  /** @default "Join the waitlist" */
  buttonLabel?: string;
  /** Button text while `onSubmit` is pending. @default "Joining…" */
  pendingLabel?: string;
  /** @default "You're on the list" */
  successTitle?: React.ReactNode;
  /** @default "We'll email you when your spot opens." */
  successMessage?: React.ReactNode;
  /** @default "Use a different email" */
  resetLabel?: string;
  /** @default "Enter your email address." */
  requiredMessage?: string;
  /** @default "Enter a valid email address." */
  invalidMessage?: string;
  /** Shown when `onSubmit` rejects. @default "Something went wrong. Please try again." */
  errorMessage?: string;
  /** People already on the list. Shows a rolling counter that goes up by one on success. */
  count?: number;
  /** Text after the counter. @default "people already joined" */
  countLabel?: string;
  /** BCP 47 locale for the counter. @default the user's locale */
  locale?: string;
  /** Called with the validated email. Throw or reject to show `errorMessage`. No backend is bundled. */
  onSubmit?: (email: string) => void | Promise<void>;
  /** Fire confetti on success. Never fires with reduced motion. @default true */
  celebrate?: boolean;
  /** CSS colours for the confetti. @default ["var(--primary)", "var(--ring)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"] */
  confettiColors?: string[];
}

type Values = { email: string };

const defaultColors = ["var(--primary)", "var(--ring)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

/** canvas-confetti only understands hex, so resolve theme variables to hex first. */
function toHex(color: string): string | null {
  const probe = document.createElement("span");
  probe.style.display = "none";
  probe.style.color = color;
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.fillStyle = resolved;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
}

async function fireConfetti(from: DOMRect | undefined, colors: string[]) {
  const { default: confetti } = await import("canvas-confetti");
  confetti({
    particleCount: 100,
    spread: 70,
    colors: colors.map(toHex).filter((c): c is string => c !== null),
    disableForReducedMotion: true,
    origin: from
      ? { x: (from.left + from.width / 2) / window.innerWidth, y: (from.top + from.height / 2) / window.innerHeight }
      : { x: 0.5, y: 0.6 },
  });
}

function Reveal({ index, className, children }: { index: number; className?: string; children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={
        reducedMotion ? { ...reducedTransition } : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }
      }
    >
      {children}
    </motion.div>
  );
}

function RollingNumber({ value, locale }: { value: number; locale?: string }) {
  const reducedMotion = useReducedMotion();
  const text = React.useMemo(() => new Intl.NumberFormat(locale).format(value), [locale, value]);
  return (
    <span className="relative inline-flex overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: "100%" }}
          animate={{ opacity: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: "-100%" }}
          transition={reducedMotion ? { ...reducedTransition } : spring.snappy}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function Waitlist({
  variant = "inline",
  title = "Be first in line",
  description,
  eyebrow,
  brand,
  footnote,
  label = "Email address",
  placeholder = "you@example.com",
  buttonLabel = "Join the waitlist",
  pendingLabel = "Joining…",
  successTitle = "You're on the list",
  successMessage = "We'll email you when your spot opens.",
  resetLabel = "Use a different email",
  requiredMessage = "Enter your email address.",
  invalidMessage = "Enter a valid email address.",
  errorMessage = "Something went wrong. Please try again.",
  count,
  countLabel = "people already joined",
  locale,
  onSubmit,
  celebrate = true,
  confettiColors = defaultColors,
  className,
  ...props
}: WaitlistProps) {
  const uid = React.useId();
  const reducedMotion = useReducedMotion();
  const page = variant === "page";
  const [done, setDone] = React.useState(false);
  const [added, setAdded] = React.useState(0);
  const [formError, setFormError] = React.useState<string | null>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const successRef = React.useRef<HTMLHeadingElement>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const focusTarget = React.useRef<"success" | "input" | null>(null);

  const schema = React.useMemo(
    () => z.object({ email: z.string().trim().min(1, requiredMessage).email(invalidMessage) }),
    [requiredMessage, invalidMessage],
  );
  const resolver = React.useCallback<Resolver<Values>>(
    async (values) => {
      const result = schema.safeParse(values);
      if (result.success) return { values: result.data, errors: {} };
      const issue = result.error.issues[0];
      const errors: FieldErrors<Values> = { email: { type: issue.code, message: issue.message } };
      return { values: {}, errors };
    },
    [schema],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver, defaultValues: { email: "" } });
  const { ref: registerRef, ...emailField } = register("email");

  const submit = handleSubmit(async ({ email }) => {
    setFormError(null);
    const from = buttonRef.current?.getBoundingClientRect();
    try {
      await onSubmit?.(email);
    } catch {
      setFormError(errorMessage);
      return;
    }
    focusTarget.current = "success";
    setDone(true);
    setAdded((n) => n + 1);
    if (celebrate && !reducedMotion) void fireConfetti(from, confettiColors);
  });

  const again = () => {
    reset();
    setFormError(null);
    focusTarget.current = "input";
    setDone(false);
  };

  React.useEffect(() => {
    if (done && focusTarget.current === "success") successRef.current?.focus();
    if (!done && focusTarget.current === "input") inputRef.current?.focus();
    focusTarget.current = null;
  }, [done]);

  const fade = reducedMotion ? { ...reducedTransition } : { duration: duration.fast, ease: ease.enter };
  const emailId = `${uid}-email`;
  const errorId = `${uid}-error`;
  const emailError = errors.email?.message;
  const Heading = page ? "h1" : "h2";

  const panel = (
    <div className="w-full">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div
            key="done"
            role="status"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="flex flex-col items-center gap-3 py-2 text-center"
          >
            <motion.span
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={reducedMotion ? { ...reducedTransition } : spring.playful}
              className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-6">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </motion.span>
            <h3 ref={successRef} tabIndex={-1} className="text-lg font-semibold outline-none">
              {successTitle}
            </h3>
            <p className="text-sm text-muted-foreground">{successMessage}</p>
            <button
              type="button"
              onClick={again}
              className="rounded-sm text-sm font-medium text-ring underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {resetLabel}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            aria-busy={isSubmitting}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={fade}
            className="flex w-full flex-col gap-2 text-start"
          >
            <label htmlFor={emailId} className="sr-only">
              {label}
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                {...emailField}
                ref={(el) => {
                  registerRef(el);
                  inputRef.current = el;
                }}
                id={emailId}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder={placeholder}
                readOnly={isSubmitting}
                aria-invalid={emailError ? true : undefined}
                aria-describedby={emailError ? errorId : undefined}
                className="h-11 min-w-0 flex-1 rounded-[calc(var(--radius)-2px)] border border-input bg-background px-3.5 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive"
              />
              <button
                ref={buttonRef}
                type="submit"
                disabled={isSubmitting}
                className="h-11 shrink-0 rounded-[calc(var(--radius)-2px)] bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60"
              >
                {isSubmitting ? pendingLabel : buttonLabel}
              </button>
            </div>
            <AnimatePresence initial={false}>
              {(emailError || formError) && (
                <motion.p
                  key={emailError ? "field" : "form"}
                  id={emailError ? errorId : undefined}
                  role="alert"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                  className="text-sm text-destructive"
                >
                  {emailError ?? formError}
                </motion.p>
              )}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );

  const counter =
    count !== undefined ? (
      <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">
          <RollingNumber value={count + added} locale={locale} />
        </span>
        {countLabel}
      </p>
    ) : null;

  const copy = (
    <>
      {eyebrow && (
        <Reveal index={0}>
          <span className="inline-block rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
            {eyebrow}
          </span>
        </Reveal>
      )}
      <Reveal index={1}>
        <Heading className={cn("text-balance font-semibold tracking-tight", page ? "text-4xl md:text-6xl" : "text-2xl md:text-3xl")}>
          {title}
        </Heading>
      </Reveal>
      {description && (
        <Reveal index={2}>
          <p className="text-pretty text-base text-muted-foreground">{description}</p>
        </Reveal>
      )}
    </>
  );

  if (page) {
    return (
      <section
        className={cn(
          "relative isolate flex min-h-dvh flex-col items-center justify-center gap-6 overflow-hidden bg-background px-6 py-20 text-center text-foreground",
          className,
        )}
        {...props}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklab,var(--primary)_18%,transparent),transparent)]"
        />
        {brand && <div className="absolute start-6 top-6 text-sm font-semibold">{brand}</div>}
        <div className="flex max-w-2xl flex-col items-center gap-4">{copy}</div>
        <Reveal index={3} className="w-full max-w-md">
          {panel}
        </Reveal>
        {counter && <Reveal index={4}>{counter}</Reveal>}
        {footnote && (
          <Reveal index={5}>
            <p className="max-w-md text-xs text-muted-foreground">{footnote}</p>
          </Reveal>
        )}
      </section>
    );
  }

  return (
    <section
      className={cn(
        "mx-auto w-full max-w-5xl rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-xs md:p-10",
        className,
      )}
      {...props}
    >
      <div className="grid gap-8 md:grid-cols-2 md:items-center md:gap-12">
        <div className="flex flex-col items-start gap-3 text-start">
          {copy}
          {counter && <Reveal index={3}>{counter}</Reveal>}
        </div>
        <div className="flex flex-col gap-3">
          <Reveal index={2}>{panel}</Reveal>
          {footnote && <p className="text-xs text-muted-foreground">{footnote}</p>}
        </div>
      </div>
    </section>
  );
}
