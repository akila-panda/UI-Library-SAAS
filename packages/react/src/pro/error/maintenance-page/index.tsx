"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface MaintenanceStep {
  id: string;
  label: string;
  status: "done" | "active" | "pending";
}

export interface MaintenanceLabels {
  eta: string;
  stepsTitle: string;
  stepStatus: Record<MaintenanceStep["status"], string>;
  emailLabel: string;
  emailPlaceholder: string;
  subscribe: string;
  sending: string;
  invalid: string;
  failed: string;
  done: string;
}

export interface MaintenancePageProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** @default "We'll be right back" */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Icon above the title. A wrench is shown by default. */
  icon?: React.ReactNode;
  /** Expected end. A Date or ISO string is formatted with `locale`; any other text is shown as is. */
  eta?: string | Date;
  /** What we are doing, in order. */
  steps?: MaintenanceStep[];
  /** Shows the "notify me" form. Throw to show the failure message. */
  onSubscribe?: (email: string) => void | Promise<void>;
  statusHref?: string;
  /** @default "Status page" */
  statusLabel?: string;
  /** BCP 47 tag for the date. @default browser */
  locale?: string;
  labels?: Partial<MaintenanceLabels>;
  /** Heading element. @default "h1" */
  as?: "h1" | "h2" | "h3" | "h4";
}

const defaultLabels: MaintenanceLabels = {
  eta: "Expected back",
  stepsTitle: "What we are doing",
  stepStatus: { done: "Done", active: "In progress", pending: "Waiting" },
  emailLabel: "Email",
  emailPlaceholder: "you@example.com",
  subscribe: "Notify me",
  sending: "Sending…",
  invalid: "Enter a valid email address.",
  failed: "Something went wrong. Try again.",
  done: "Thanks. We will email you when we are back.",
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const svg = { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function Reveal({ index, hydrated, className, children }: { index: number; hydrated: boolean; className?: string; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const [armed, setArmed] = React.useState(hydrated);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={hydrated ? hidden : false}
      animate={shown ? { opacity: 1, y: 0 } : hidden}
      transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(index, stagger.maxItems) * stagger.base }}
    >
      {children}
    </motion.div>
  );
}

function Marker({ status }: { status: MaintenanceStep["status"] }) {
  if (status === "done")
    return (
      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
        <svg {...svg} className="size-3"><path d="m3.5 8.5 3 3 6-7" /></svg>
      </span>
    );
  return (
    <span aria-hidden="true" className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2", status === "active" ? "border-primary" : "border-border")}>
      {status === "active" && <span className="size-2 rounded-full bg-primary" />}
    </span>
  );
}

/** Maintenance page with an expected end time, a progress checklist and an optional "notify me" form. */
export function MaintenancePage({
  title = "We'll be right back",
  description,
  icon,
  eta,
  steps,
  onSubscribe,
  statusHref,
  statusLabel = "Status page",
  locale,
  labels: labelOverrides,
  as: Heading = "h1",
  className,
  ...props
}: MaintenancePageProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides, stepStatus: { ...defaultLabels.stepStatus, ...labelOverrides?.stepStatus } };
  const reducedMotion = useReducedMotion();
  const [hydrated, setHydrated] = React.useState(false);
  React.useEffect(() => setHydrated(true), []);
  const [state, setState] = React.useState<"idle" | "invalid" | "sending" | "failed" | "done">("idle");
  const [email, setEmail] = React.useState("");

  const when = eta instanceof Date || (eta && !Number.isNaN(Date.parse(eta))) ? new Date(eta) : null;
  const etaText = when ? new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(when) : (eta as string | undefined);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setState("invalid");
    setState("sending");
    try {
      await onSubscribe?.(email.trim());
      setState("done");
    } catch {
      setState("failed");
    }
  };
  const error = state === "invalid" ? labels.invalid : state === "failed" ? labels.failed : "";
  let n = 0;

  return (
    <section aria-labelledby={`${uid}-title`} className={cn("mx-auto flex w-full max-w-xl flex-col items-center gap-8 px-6 py-20 text-center", className)} {...props}>
      <Reveal index={n++} hydrated={hydrated} className="flex flex-col items-center gap-4">
        <span aria-hidden="true" className="grid size-14 place-items-center rounded-2xl border border-border bg-muted text-foreground">
          {icon ?? (
            <svg {...svg} strokeWidth={1.75} className="size-7">
              <path d="M10.5 2.5a3.5 3.5 0 0 0-3.2 4.8L2.5 12.1a1.4 1.4 0 0 0 2 2l4.8-4.8a3.5 3.5 0 0 0 4.8-3.2l-2.1 2.1-1.8-.4-.4-1.8z" />
            </svg>
          )}
        </span>
        <Heading id={`${uid}-title`} className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">{title}</Heading>
        {description && <p className="max-w-md text-muted-foreground text-pretty">{description}</p>}
        {etaText && (
          <p className="rounded-full border border-border bg-background px-3 py-1 text-sm">
            <span className="text-muted-foreground">{labels.eta}: </span>
            <time dateTime={when?.toISOString()} className="font-medium">{etaText}</time>
          </p>
        )}
      </Reveal>

      {steps && steps.length > 0 && (
        <Reveal index={n++} hydrated={hydrated} className="w-full rounded-[var(--radius)] border border-border bg-card p-5 text-start text-card-foreground">
          <h2 className="mb-4 text-sm font-semibold">{labels.stepsTitle}</h2>
          <ol className="flex flex-col gap-3">
            {steps.map((s) => (
              <li key={s.id} className="flex items-center gap-3 text-sm" aria-current={s.status === "active" ? "step" : undefined}>
                <Marker status={s.status} />
                <span className={cn("flex-1", s.status === "pending" && "text-muted-foreground")}>{s.label}</span>
                <span className="text-xs text-muted-foreground">{labels.stepStatus[s.status]}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      )}

      {onSubscribe && (
        <Reveal index={n++} hydrated={hydrated} className="w-full">
          {state === "done" ? (
            <p role="status" className="inline-flex items-center gap-2 text-sm">
              <motion.span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={reducedMotion ? reduced : spring.playful}
              >
                <svg {...svg} className="size-3"><path d="m3.5 8.5 3 3 6-7" /></svg>
              </motion.span>
              {labels.done}
            </p>
          ) : (
            <form noValidate onSubmit={submit} className="flex flex-col gap-2 text-start">
              <label htmlFor={`${uid}-email`} className="text-sm font-medium">{labels.emailLabel}</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id={`${uid}-email`}
                  type="email"
                  autoComplete="email"
                  value={email}
                  placeholder={labels.emailPlaceholder}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${uid}-err` : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (state === "invalid" || state === "failed") setState("idle");
                  }}
                  className={cn("h-10 min-w-0 flex-1 rounded-md border border-input bg-background px-3 text-sm placeholder:text-muted-foreground aria-invalid:border-destructive", focus)}
                />
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className={cn("h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 disabled:opacity-60", focus)}
                >
                  {state === "sending" ? labels.sending : labels.subscribe}
                </button>
              </div>
              <p id={`${uid}-err`} role="alert" className="min-h-5 text-sm text-destructive">{error}</p>
            </form>
          )}
        </Reveal>
      )}

      {statusHref && (
        <Reveal index={n++} hydrated={hydrated}>
          <a href={statusHref} className={cn("rounded-sm text-sm font-medium underline underline-offset-4 hover:text-muted-foreground", focus)}>{statusLabel}</a>
        </Reveal>
      )}
    </section>
  );
}
