"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useForm, type FieldErrors, type FieldValues, type Resolver } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced } from "@/lib/motion";

const easeEnter = [...ease.enter] as [number, number, number, number];
const fade = { duration: reduced.duration, ease: [...reduced.ease] as [number, number, number, number] };

/* ───────────────────────── internals (inlined so the block installs on its own) ───────────────────────── */

/** Minimal zod → react-hook-form resolver, so no extra dependency is needed. */
function zodResolver<T extends FieldValues>(schema: z.ZodType<T>): Resolver<T> {
  return async (values) => {
    const result = schema.safeParse(values);
    if (result.success) return { values: result.data, errors: {} };
    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.map(String).join(".");
      if (key && !errors[key]) errors[key] = { type: issue.code, message: issue.message };
    }
    return { values: {}, errors: errors as FieldErrors<T> };
  };
}

const SECOND = 1000;

/**
 * Seconds left until `target`, or `null` before mount (so server and client markup match).
 * Ticks only while the element is on screen and the tab is visible, then re-syncs from the clock.
 */
function useCountdown(target: number, now: () => number, ref: React.RefObject<HTMLElement | null>) {
  const [left, setLeft] = React.useState<number | null>(null);
  const nowRef = React.useRef(now);
  nowRef.current = now;
  React.useEffect(() => {
    const el = ref.current;
    if (!Number.isFinite(target)) {
      setLeft(0);
      return;
    }
    const sync = () => setLeft(Math.max(0, Math.ceil((target - nowRef.current()) / SECOND)));
    sync();
    let timer: ReturnType<typeof setInterval> | undefined;
    let visible = true;
    const stop = () => {
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
    };
    const update = () => {
      const run = visible && !document.hidden;
      if (run && timer === undefined) {
        sync();
        timer = setInterval(sync, 250);
      } else if (!run) stop();
    };
    const io = typeof IntersectionObserver !== "undefined" && el ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; update(); }) : null;
    io?.observe(el!);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [target, ref]);
  return left;
}

function split(total: number) {
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

function Digit({ char, animate }: { char: string; animate: boolean }) {
  return (
    <span className="relative inline-flex h-[1em] w-[0.62em] justify-center overflow-clip leading-none">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={char}
          className="block"
          initial={animate ? { opacity: 0, y: distance.reveal / 2 } : false}
          animate={{ opacity: 1, y: 0 }}
          exit={animate ? { opacity: 0, y: -distance.reveal / 2 } : { opacity: 0, transition: { duration: 0 } }}
          transition={{ duration: duration.fast, ease: easeEnter }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Unit({ value, label, animate }: { value: number | null; label: string; animate: boolean }) {
  const text = value === null ? "––" : String(value).padStart(2, "0");
  return (
    <div data-slot="countdown-unit" className="flex flex-col items-center gap-2 rounded-xl border border-border bg-card px-3 py-4 sm:px-5">
      <div aria-hidden="true" dir="ltr" className="flex text-4xl font-semibold tabular-nums tracking-tight text-card-foreground sm:text-5xl">
        {text.split("").map((c, i) => (
          <Digit key={text.length - i} char={c} animate={animate} />
        ))}
      </div>
      <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
    </div>
  );
}

/* ───────────────────────── public types ───────────────────────── */

export interface WaitlistCountdownLabels {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  launches: string;
  email: string;
  placeholder: string;
  join: string;
  joining: string;
  emailRequired: string;
  emailInvalid: string;
  generic: string;
  successTitle: string;
  successBody: string;
  position: (n: string) => string;
  joined: (n: string) => string;
  live: string;
  liveBody: string;
  /** Screen-reader sentence for the time left, e.g. "3 days, 4 hours, 12 minutes". */
  remaining: (parts: { days: number; hours: number; minutes: number }) => string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const defaultWaitlistCountdownLabels: WaitlistCountdownLabels = {
  days: "Days",
  hours: "Hours",
  minutes: "Minutes",
  seconds: "Seconds",
  launches: "Launches",
  email: "Email address",
  placeholder: "you@company.com",
  join: "Notify me",
  joining: "Joining…",
  emailRequired: "Enter your email.",
  emailInvalid: "Enter a valid email address.",
  generic: "Something went wrong. Please try again.",
  successTitle: "You're on the list",
  successBody: "We'll email you the moment we launch.",
  position: (n) => `You're number ${n} in line.`,
  joined: (n) => `${n} people have already joined`,
  live: "We're live",
  liveBody: "The wait is over. Come on in.",
  remaining: ({ days, hours, minutes }) =>
    `${plural(days, "day", "days")}, ${plural(hours, "hour", "hours")}, ${plural(minutes, "minute", "minutes")} left`,
};

export interface WaitlistCountdownProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "onSubmit"> {
  /** The launch moment. */
  launchAt: Date | string | number;
  /** Called with the email. Throw to show an error; return `{ position }` to tell the person where they are in line. */
  onSubmit?: (email: string) => void | { position?: number } | Promise<void | { position?: number }>;
  /** Fires once when the countdown reaches zero while mounted. */
  onLaunch?: () => void;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Social proof under the form. */
  joined?: number;
  /** Replaces the countdown and form after launch. */
  launchedContent?: React.ReactNode;
  /** Date and number formatting locale. */
  locale?: string;
  /** Clock override for tests and demos. @default Date.now */
  now?: () => number;
  labels?: Partial<WaitlistCountdownLabels>;
  /** Heading level of the title. @default 2 */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/* ───────────────────────── component ───────────────────────── */

export function WaitlistCountdown({
  launchAt,
  onSubmit,
  onLaunch,
  eyebrow,
  title,
  description,
  joined,
  launchedContent,
  locale,
  now = Date.now,
  labels: labelOverrides,
  headingLevel = 2,
  className,
  ...props
}: WaitlistCountdownProps) {
  const labels = { ...defaultWaitlistCountdownLabels, ...labelOverrides };
  const reduce = useReducedMotion();
  const rootRef = React.useRef<HTMLElement>(null);
  const target = new Date(launchAt).getTime();
  const left = useCountdown(target, now, rootRef);
  const launched = left === 0 && Number.isFinite(target);
  const firedRef = React.useRef(false);
  const onLaunchRef = React.useRef(onLaunch);
  onLaunchRef.current = onLaunch;
  const prev = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (left !== null && prev.current !== null && prev.current > 0 && left === 0 && !firedRef.current) {
      firedRef.current = true;
      onLaunchRef.current?.();
    }
    prev.current = left;
  }, [left]);

  const parts = split(left ?? 0);
  const minuteKey = left === null ? null : Math.floor(left / 60);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the sentence only changes once a minute
  const spoken = React.useMemo(() => (left === null ? "" : labels.remaining(split(left))), [minuteKey]);
  const dateText = Number.isFinite(target)
    ? new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short" }).format(target)
    : "";

  const Heading = `h${headingLevel}` as "h2";
  const titleId = React.useId();

  /* form */
  const schema = React.useMemo(
    () => z.object({ email: z.string().min(1, labels.emailRequired).email(labels.emailInvalid) }),
    [labels.emailRequired, labels.emailInvalid],
  );
  type Values = z.infer<typeof schema>;
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: "" } });
  const [done, setDone] = React.useState<{ position?: number } | null>(null);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const emailError = form.formState.errors.email?.message;
  const submit = form.handleSubmit(async ({ email }) => {
    setServerError(null);
    try {
      const result = await onSubmit?.(email);
      setDone(result && typeof result === "object" ? result : {});
    } catch (e) {
      setServerError(e instanceof Error && e.message ? e.message : labels.generic);
    }
  });
  const nf = new Intl.NumberFormat(locale);
  const transition = reduce ? fade : { duration: duration.base, ease: easeEnter };

  return (
    <section
      ref={rootRef}
      data-slot="waitlist-countdown"
      aria-labelledby={title ? titleId : undefined}
      className={cn("mx-auto flex w-full max-w-2xl flex-col items-center gap-8 px-4 py-16 text-center", className)}
      {...props}
    >
      {title || description || eyebrow ? (
        <header className="flex flex-col items-center gap-3">
          {eyebrow ? <p className="text-sm font-medium text-primary">{eyebrow}</p> : null}
          {title ? (
            <Heading id={titleId} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              {title}
            </Heading>
          ) : null}
          {description ? <p className="max-w-xl text-muted-foreground text-pretty">{description}</p> : null}
        </header>
      ) : null}

      {launched ? (
        <div data-slot="waitlist-launched" role="status" className="flex flex-col items-center gap-2">
          {launchedContent ?? (
            <>
              <p className="text-2xl font-semibold tracking-tight">{labels.live}</p>
              <p className="text-muted-foreground">{labels.liveBody}</p>
            </>
          )}
        </div>
      ) : (
        <>
          <div className="flex w-full flex-col items-center gap-3">
            <div role="timer" data-slot="countdown" className="grid w-full grid-cols-4 gap-2 sm:gap-4">
              <span className="sr-only">{spoken}</span>
              <Unit value={left === null ? null : parts.days} label={labels.days} animate={!reduce} />
              <Unit value={left === null ? null : parts.hours} label={labels.hours} animate={!reduce} />
              <Unit value={left === null ? null : parts.minutes} label={labels.minutes} animate={!reduce} />
              <Unit value={left === null ? null : parts.seconds} label={labels.seconds} animate={!reduce} />
            </div>
            {dateText ? (
              <p className="text-sm text-muted-foreground">
                {labels.launches} <time dateTime={new Date(target).toISOString()} suppressHydrationWarning>{dateText}</time>
              </p>
            ) : null}
          </div>

          <div className="w-full max-w-md" data-slot="waitlist-form-area">
            <AnimatePresence mode="wait" initial={false}>
              {done ? (
                <motion.div
                  key="done"
                  data-slot="waitlist-success"
                  role="status"
                  className="flex flex-col items-center gap-1 rounded-xl border border-border bg-card px-4 py-5"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={transition}
                >
                  <p className="font-medium">{labels.successTitle}</p>
                  <p className="text-sm text-muted-foreground">{labels.successBody}</p>
                  {done.position ? <p className="text-sm font-medium text-primary">{labels.position(nf.format(done.position))}</p> : null}
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  data-slot="waitlist-form"
                  noValidate
                  onSubmit={submit}
                  className="flex flex-col gap-2 text-start"
                  exit={{ opacity: 0 }}
                  transition={transition}
                >
                  <label htmlFor={`${titleId}-email`} className="sr-only">
                    {labels.email}
                  </label>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      id={`${titleId}-email`}
                      type="email"
                      autoComplete="email"
                      placeholder={labels.placeholder}
                      aria-invalid={emailError ? true : undefined}
                      aria-describedby={emailError || serverError ? `${titleId}-error` : undefined}
                      disabled={form.formState.isSubmitting}
                      className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:border-destructive disabled:opacity-60"
                      {...form.register("email")}
                    />
                    <button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
                    >
                      {form.formState.isSubmitting ? labels.joining : labels.join}
                    </button>
                  </div>
                  <p id={`${titleId}-error`} role="alert" className="min-h-4 text-xs text-destructive">
                    {emailError ?? serverError}
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {typeof joined === "number" ? <p className="text-sm text-muted-foreground">{labels.joined(nf.format(joined))}</p> : null}
        </>
      )}
    </section>
  );
}

export default WaitlistCountdown;
