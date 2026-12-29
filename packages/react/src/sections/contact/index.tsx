"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface ContactLabels {
  name: string;
  email: string;
  topic: string;
  topicPlaceholder: string;
  message: string;
  send: string;
  sending: string;
  sendAnother: string;
  nameError: string;
  emailError: string;
  topicError: string;
  messageError: string;
  messageMaxError: string;
  submitError: string;
  mapLabel: string;
}

const defaultLabels: ContactLabels = {
  name: "Name",
  email: "Email",
  topic: "Topic",
  topicPlaceholder: "Choose a topic",
  message: "Message",
  send: "Send message",
  sending: "Sending…",
  sendAnother: "Send another message",
  nameError: "Enter your name (at least 2 characters).",
  emailError: "Enter a valid email address.",
  topicError: "Choose a topic.",
  messageError: "Write at least 10 characters.",
  messageMaxError: "Keep it under 1000 characters.",
  submitError: "Something went wrong. Please try again.",
  mapLabel: "Map of our location",
};

export interface ContactValues {
  name: string;
  email: string;
  topic?: string;
  message: string;
}

export interface ContactInfoItem {
  label: string;
  value: string;
  href?: string;
  /** Decorative icon. */
  icon?: React.ReactNode;
}

export interface ContactFormProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "onSubmit"> {
  /** "info": details beside the form. "map": form beside a map. @default "info" */
  variant?: "map" | "info";
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Adds a required topic select when provided. */
  topics?: string[];
  /** Contact details (email, phone, address…). */
  info?: ContactInfoItem[];
  /** Your own map (iframe, Mapbox…). A decorative placeholder is drawn when omitted. */
  map?: React.ReactNode;
  /** Shown over the map: place name or address. */
  address?: React.ReactNode;
  /** Called with validated values. Throw to show the error message. No backend is bundled. */
  onSubmit: (values: ContactValues) => void | Promise<void>;
  /** Called after a successful submit, e.g. to show a toast. */
  onSuccess?: () => void;
  successTitle?: React.ReactNode;
  successMessage?: React.ReactNode;
  /** Override any UI string (translations). */
  labels?: Partial<ContactLabels>;
}

type FormValues = { name: string; email: string; topic: string; message: string; website: string };

const makeSchema = (l: ContactLabels, hasTopic: boolean) =>
  z.object({
    name: z.string().trim().min(2, l.nameError),
    email: z.string().trim().pipe(z.email(l.emailError)),
    topic: hasTopic ? z.string().min(1, l.topicError) : z.string(),
    message: z.string().trim().min(10, l.messageError).max(1000, l.messageMaxError),
    website: z.string().max(0),
  });

const control =
  "w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-instant) aria-[invalid=true]:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: React.ReactNode; children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-foreground">
          {label}
        </label>
        {hint ? <span className="text-xs text-muted-foreground tabular-nums">{hint}</span> : null}
      </div>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="error"
            id={`${id}-error`}
            className="text-sm text-destructive"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -distance.reveal / 2 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
            transition={reducedMotion ? reduced : spring.snappy}
          >
            {error}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function MapPlaceholder({ label }: { label: string }) {
  return (
    <svg role="img" aria-label={label} viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="size-full text-border" fill="none">
      <rect width="400" height="300" className="fill-muted" />
      <g stroke="currentColor" strokeWidth="10" strokeLinecap="round">
        <path d="M-10 90 C90 70 140 150 230 130 S360 60 420 90" />
        <path d="M60 -10 C80 80 40 160 90 230 S130 300 140 320" />
        <path d="M-10 220 C100 200 200 260 420 200" />
        <path d="M300 -10 C280 90 330 170 310 320" />
      </g>
      <g stroke="currentColor" strokeWidth="3" opacity="0.7">
        <path d="M-10 150 L420 130" />
        <path d="M200 -10 L210 320" />
      </g>
      <g className="text-primary">
        <circle cx="205" cy="140" r="18" fill="currentColor" opacity="0.18" />
        <path d="M205 118c-9 0-16 7-16 16 0 12 16 28 16 28s16-16 16-28c0-9-7-16-16-16Z" fill="currentColor" />
        <circle cx="205" cy="134" r="6" className="fill-primary-foreground" />
      </g>
    </svg>
  );
}

export function ContactForm({
  variant = "info",
  title,
  description,
  topics,
  info = [],
  map,
  address,
  onSubmit,
  onSuccess,
  successTitle = "Message sent",
  successMessage = "Thanks for reaching out. We will get back to you soon.",
  labels,
  className,
  ...props
}: ContactFormProps) {
  const l = { ...defaultLabels, ...labels };
  const uid = React.useId().replace(/:/g, "");
  const reducedMotion = useReducedMotion();
  const hasTopic = !!topics?.length;
  const [status, setStatus] = React.useState<"idle" | "success">("idle");
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const successRef = React.useRef<HTMLDivElement>(null);
  const schema = React.useMemo(() => makeSchema(l, hasTopic), [hasTopic, JSON.stringify(l)]); // eslint-disable-line react-hooks/exhaustive-deps

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema) as unknown as Resolver<FormValues>,
    mode: "onTouched",
    defaultValues: { name: "", email: "", topic: "", message: "", website: "" },
  });

  React.useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  const submit = handleSubmit(async (v) => {
    setSubmitError(null);
    if (v.website) {
      setStatus("success"); // honeypot: pretend it worked
      return;
    }
    try {
      await onSubmit({ name: v.name, email: v.email, topic: hasTopic ? v.topic : undefined, message: v.message });
      setStatus("success");
      onSuccess?.();
    } catch {
      setSubmitError(l.submitError);
    }
  });

  const rise = (i: number) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });

  const headingId = `${uid}-title`;
  const errorId = (k: keyof FormValues) => (errors[k] ? `${uid}-${k}-error` : undefined);
  const messageLen = watch("message")?.length ?? 0;

  const form = (
    <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="done"
            ref={successRef}
            tabIndex={-1}
            role="status"
            className="flex flex-col items-start gap-4 outline-none"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? reduced : spring.gentle}
          >
            <span aria-hidden="true" className="inline-flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <motion.svg
                viewBox="0 0 16 16"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reducedMotion ? false : { clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                transition={reducedMotion ? reduced : { duration: duration.base, ease: ease.enter, delay: duration.fast }}
              >
                <path d="m3 8.5 3.2 3.2L13 4.5" />
              </motion.svg>
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-semibold tracking-tight">{successTitle}</h3>
              <p className="text-sm text-muted-foreground">{successMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                reset();
                setStatus("idle");
              }}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {l.sendAnother}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            aria-busy={isSubmitting || undefined}
            className="flex flex-col gap-5"
            initial={reducedMotion ? { opacity: 0 } : false}
            animate={{ opacity: 1 }}
            transition={reducedMotion ? reduced : { duration: duration.base }}
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field id={`${uid}-name`} label={l.name} error={errors.name?.message}>
                <input id={`${uid}-name`} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errorId("name")} className={cn(control, "h-10")} {...register("name")} />
              </Field>
              <Field id={`${uid}-email`} label={l.email} error={errors.email?.message}>
                <input id={`${uid}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errorId("email")} className={cn(control, "h-10")} {...register("email")} />
              </Field>
            </div>
            {hasTopic ? (
              <Field id={`${uid}-topic`} label={l.topic} error={errors.topic?.message}>
                <select id={`${uid}-topic`} aria-invalid={!!errors.topic} aria-describedby={errorId("topic")} className={cn(control, "h-10")} {...register("topic")}>
                  <option value="">{l.topicPlaceholder}</option>
                  {topics!.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </Field>
            ) : null}
            <Field id={`${uid}-message`} label={l.message} error={errors.message?.message} hint={`${messageLen}/1000`}>
              <textarea id={`${uid}-message`} rows={5} aria-invalid={!!errors.message} aria-describedby={errorId("message")} className={cn(control, "resize-y py-2")} {...register("message")} />
            </Field>
            {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
            <div aria-hidden="true" className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" {...register("website")} />
              </label>
            </div>
            {submitError ? (
              <p role="alert" className="text-sm text-destructive">
                {submitError}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-start"
            >
              {isSubmitting ? l.sending : l.send}
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );

  const infoList = info.length ? (
    <ul className={cn("flex flex-col", variant === "info" ? "gap-4" : "gap-3")}>
      {info.map((it) => {
        const body = (
          <>
            {it.icon ? (
              <span aria-hidden="true" className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground">
                {it.icon}
              </span>
            ) : null}
            <span className="flex min-w-0 flex-col text-start">
              <span className="text-xs font-medium text-muted-foreground">{it.label}</span>
              <span className="truncate text-sm font-medium text-foreground">{it.value}</span>
            </span>
          </>
        );
        return (
          <li key={it.label}>
            {it.href ? (
              <a href={it.href} className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                {body}
              </a>
            ) : (
              <div className="flex items-center gap-3">{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  ) : null;

  const header = (
    <div className="flex flex-col gap-3">
      <h2 id={headingId} className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
        {title}
      </h2>
      {description ? <p className="max-w-prose text-base text-muted-foreground">{description}</p> : null}
    </div>
  );

  return (
    <section aria-labelledby={headingId} className={cn("w-full px-4 py-16 text-foreground sm:px-6", className)} {...props}>
      <div className="mx-auto max-w-6xl">
        {variant === "info" ? (
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <motion.div className="flex flex-col gap-8" {...rise(0)}>
              {header}
              {infoList}
            </motion.div>
            <motion.div {...rise(1)}>{form}</motion.div>
          </div>
        ) : (
          <div className="flex flex-col gap-10">
            <motion.div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between" {...rise(0)}>
              {header}
              {infoList ? <div className="lg:min-w-64">{infoList}</div> : null}
            </motion.div>
            <div className="grid gap-6 lg:grid-cols-2">
              <motion.div {...rise(1)}>{form}</motion.div>
              <motion.div className="relative min-h-80 overflow-hidden rounded-[var(--radius)] border border-border" {...rise(2)}>
                {map ?? <MapPlaceholder label={l.mapLabel} />}
                {address ? (
                  <div className="absolute inset-x-3 bottom-3 rounded-lg border border-border bg-card/90 px-3 py-2 text-sm text-card-foreground shadow-sm backdrop-blur-sm sm:inset-x-auto sm:start-3 sm:max-w-xs">
                    {address}
                  </div>
                ) : null}
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
