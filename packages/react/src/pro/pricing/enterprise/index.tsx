"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";
import { BorderBeam } from "@/components/ui/border-beam";

export interface EnterpriseValues {
  name: string;
  email: string;
  company: string;
  size: string;
  message: string;
}

export interface PricingEnterpriseProps extends Omit<React.ComponentProps<"section">, "title" | "onSubmit"> {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** What enterprise gets. */
  features?: string[];
  /** Short trust badges, e.g. "SOC 2 Type II". */
  trust?: string[];
  /** Direct contact lines. */
  contact?: { email?: string; phone?: string };
  /** Company-size options. @default ["1–50", "51–200", "201–1,000", "1,000+"] */
  sizes?: string[];
  /** Called with the values. Throw or reject to show the error message. No backend is bundled. */
  onSubmit?: (values: EnterpriseValues) => void | Promise<void>;
  /** @default "Contact sales" */
  submitLabel?: string;
  /** @default "Thanks, we'll be in touch" */
  successTitle?: React.ReactNode;
  /** @default "A member of our team will reply within one business day." */
  successMessage?: React.ReactNode;
  beamProps?: Omit<React.ComponentProps<typeof BorderBeam>, "children">;
  labels?: Partial<{
    name: string;
    email: string;
    company: string;
    size: string;
    message: string;
    choose: string;
    required: string;
    invalidEmail: string;
    error: string;
    submitting: string;
    contactUs: string;
  }>;
}

const defaults = {
  name: "Full name",
  email: "Work email",
  company: "Company",
  size: "Company size",
  message: "How can we help?",
  choose: "Select…",
  required: "This field is required.",
  invalidEmail: "Enter a valid email address.",
  error: "Something went wrong. Please try again.",
  submitting: "Sending…",
  contactUs: "Prefer to talk?",
};
const enter =
  "animate-in fade-in slide-in-from-bottom-[var(--distance-reveal)] fill-mode-backwards duration-(--duration-hero) ease-(--ease-enter) [animation-delay:calc(var(--stagger-base)*var(--i,0))]";
const step = (i: number) => ({ "--i": Math.min(i, stagger.maxItems) }) as React.CSSProperties;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const field =
  "h-11 w-full rounded-lg border border-input bg-background px-3 text-base transition-colors duration-(--duration-instant) placeholder:text-muted-foreground aria-invalid:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<keyof EnterpriseValues, string>>;

export function PricingEnterprise({
  eyebrow,
  title,
  description,
  features,
  trust,
  contact,
  sizes = ["1–50", "51–200", "201–1,000", "1,000+"],
  onSubmit,
  submitLabel = "Contact sales",
  successTitle = "Thanks, we'll be in touch",
  successMessage = "A member of our team will reply within one business day.",
  beamProps,
  labels: labelsProp,
  className,
  ...props
}: PricingEnterpriseProps) {
  const l = { ...defaults, ...labelsProp };
  const id = React.useId();
  const reduced = useReducedMotion();
  const formRef = React.useRef<HTMLFormElement>(null);
  const doneRef = React.useRef<HTMLDivElement>(null);
  const [errors, setErrors] = React.useState<Errors>({});
  const [formError, setFormError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success">("idle");

  React.useEffect(() => {
    if (status === "success") doneRef.current?.focus();
  }, [status]);

  async function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "submitting") return;
    const f = new FormData(e.currentTarget);
    const v: EnterpriseValues = {
      name: String(f.get("name") ?? "").trim(),
      email: String(f.get("email") ?? "").trim(),
      company: String(f.get("company") ?? "").trim(),
      size: String(f.get("size") ?? ""),
      message: String(f.get("message") ?? "").trim(),
    };
    const next: Errors = {};
    if (!v.name) next.name = l.required;
    if (!v.email) next.email = l.required;
    else if (!emailRe.test(v.email)) next.email = l.invalidEmail;
    if (!v.company) next.company = l.required;
    setErrors(next);
    setFormError(null);
    const first = (["name", "email", "company"] as const).find((k) => next[k]);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus("submitting");
    try {
      await onSubmit?.(v);
      setStatus("success");
    } catch {
      setFormError(l.error);
      setStatus("idle");
    }
  }

  const swap = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: reducedTransition }
    : {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1, transition: spring.gentle },
        exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.exit } },
      };

  const text = (name: keyof EnterpriseValues, label: string, type = "text", auto?: string) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        autoComplete={auto}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-${name}-err` : undefined}
        onChange={() => errors[name] && setErrors((p) => ({ ...p, [name]: undefined }))}
        className={field}
      />
      {errors[name] ? (
        <p id={`${id}-${name}-err`} className="mt-1 text-sm text-destructive">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <section className={cn("w-full bg-background px-6 py-16 text-foreground sm:py-20 lg:py-28", className)} {...props}>
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col items-start gap-6">
          {eyebrow ? (
            <div style={step(0)} className={cn(enter, "inline-flex items-center gap-2 rounded-full border border-border bg-background/60 px-3 py-1 text-sm text-muted-foreground")}>
              {eyebrow}
            </div>
          ) : null}
          <h2 style={step(1)} className={cn(enter, "text-balance text-3xl font-semibold leading-[1.1] tracking-tight sm:text-4xl lg:text-5xl")}>
            {title}
          </h2>
          {description ? (
            <p style={step(2)} className={cn(enter, "max-w-xl text-pretty text-lg text-muted-foreground")}>
              {description}
            </p>
          ) : null}
          {features?.length ? (
            <ul style={step(3)} className={cn(enter, "grid gap-3 text-sm sm:text-base")}>
              {features.map((f) => (
                <li key={f} className="flex items-start gap-3">
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
          ) : null}
          {trust?.length ? (
            <ul style={step(4)} className={cn(enter, "flex flex-wrap gap-2")}>
              {trust.map((t) => (
                <li key={t} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                  {t}
                </li>
              ))}
            </ul>
          ) : null}
          {contact?.email || contact?.phone ? (
            <p style={step(5)} className={cn(enter, "text-sm text-muted-foreground")}>
              {l.contactUs}{" "}
              {contact.email ? (
                <a href={`mailto:${contact.email}`} className={cn("rounded text-ring underline-offset-4 hover:underline", focus)}>
                  {contact.email}
                </a>
              ) : null}
              {contact.email && contact.phone ? " · " : null}
              {contact.phone ? (
                <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={cn("rounded text-ring underline-offset-4 hover:underline", focus)}>
                  {contact.phone}
                </a>
              ) : null}
            </p>
          ) : null}
        </div>

        <div style={step(2)} className={cn(enter, "relative overflow-hidden rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-xl shadow-foreground/5 sm:p-8")}>
          <AnimatePresence mode="wait" initial={false}>
            {status === "success" ? (
              <motion.div key="done" ref={doneRef} tabIndex={-1} role="status" className={cn("flex items-start gap-3 rounded-lg outline-none", focus)} {...swap}>
                <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
                  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                </span>
                <div>
                  <p className="font-medium">{successTitle}</p>
                  <p className="text-sm text-muted-foreground">{successMessage}</p>
                </div>
              </motion.div>
            ) : (
              <motion.form key="form" ref={formRef} noValidate onSubmit={handle} className="grid gap-4" {...swap}>
                <div className="grid gap-4 sm:grid-cols-2">
                  {text("name", l.name, "text", "name")}
                  {text("email", l.email, "email", "email")}
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {text("company", l.company, "text", "organization")}
                  <div>
                    <label htmlFor={`${id}-size`} className="mb-1.5 block text-sm font-medium">
                      {l.size}
                    </label>
                    <select id={`${id}-size`} name="size" defaultValue="" className={field}>
                      <option value="">{l.choose}</option>
                      {sizes.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label htmlFor={`${id}-message`} className="mb-1.5 block text-sm font-medium">
                    {l.message}
                  </label>
                  <textarea id={`${id}-message`} name="message" rows={4} className={cn(field, "h-auto py-2")} />
                </div>
                <p role="alert" className="min-h-5 text-sm text-destructive">
                  {formError}
                </p>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  aria-busy={status === "submitting"}
                  className={cn("h-11 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60", focus)}
                >
                  {status === "submitting" ? l.submitting : submitLabel}
                </button>
              </motion.form>
            )}
          </AnimatePresence>
          <BorderBeam {...beamProps} />
        </div>
      </div>
    </section>
  );
}
