"use client";

import * as React from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced, spring, stagger } from "@/lib/motion";

export interface FooterLink {
  label: string;
  href: string;
}
export interface FooterColumn {
  /** Column heading. */
  title: string;
  links: FooterLink[];
}
export interface FooterSocial {
  /** Accessible name, e.g. "GitHub". */
  label: string;
  href: string;
  /** Icon node, 18px. */
  icon: React.ReactNode;
}
export interface FooterNewsletter {
  title?: string;
  description?: string;
  /** @default "you@example.com" */
  placeholder?: string;
  /** @default "Subscribe" */
  buttonLabel?: string;
  /** @default "Thanks! Check your inbox to confirm." */
  successMessage?: string;
  /** @default "Something went wrong. Try again." */
  errorMessage?: string;
  /** Called with a valid email. Reject to show the error message. */
  onSubmit?: (email: string) => void | Promise<void>;
}
export interface FooterLocale {
  value: string;
  label: string;
}

export interface FooterProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  /** "columns" is the 4-column layout, "minimal" a single compact row. @default "columns" */
  variant?: "columns" | "minimal";
  /** Logo and name block. */
  brand?: React.ReactNode;
  /** Sentence under the brand. */
  description?: string;
  /** Link groups. The 4-column layout shows up to three beside the brand. */
  columns?: FooterColumn[];
  /** Social icon links. */
  socials?: FooterSocial[];
  /** Email sign-up. */
  newsletter?: FooterNewsletter;
  /** Language options for the switcher. Hidden when empty. */
  locales?: FooterLocale[];
  /** Selected language (controlled). */
  locale?: string;
  /** Called when the language changes. */
  onLocaleChange?: (value: string) => void;
  /** Accessible name of the language select. @default "Language" */
  localeLabel?: string;
  /** Copyright line. */
  legal?: React.ReactNode;
  /** Small links beside the copyright, e.g. Privacy, Terms. */
  legalLinks?: FooterLink[];
}

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const linkCls = cn("rounded-sm text-sm text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground", focus);

function Newsletter({ title, description, placeholder = "you@example.com", buttonLabel = "Subscribe", successMessage = "Thanks! Check your inbox to confirm.", errorMessage = "Something went wrong. Try again.", onSubmit, inline }: FooterNewsletter & { inline?: boolean }) {
  const id = React.useId();
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const input = React.useRef<HTMLInputElement>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.current?.checkValidity()) {
      input.current?.reportValidity();
      return;
    }
    setStatus("loading");
    try {
      await onSubmit?.(input.current.value);
      setStatus("success");
      input.current.value = "";
    } catch {
      setStatus("error");
    }
  };

  return (
    <form onSubmit={submit} noValidate={false} className={cn("flex flex-col gap-2", inline ? "w-full sm:max-w-sm" : "max-w-sm")}>
      {title && <p className="text-sm font-medium">{title}</p>}
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      <div className="flex gap-2">
        <label htmlFor={id} className="sr-only">Email address</label>
        <input
          ref={input}
          id={id}
          type="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          aria-describedby={`${id}-msg`}
          aria-invalid={status === "error" || undefined}
          className={cn("h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground", focus)}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className={cn("h-10 shrink-0 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 disabled:opacity-60", focus)}
        >
          {buttonLabel}
        </button>
      </div>
      <p id={`${id}-msg`} role="status" className={cn("min-h-5 text-sm", status === "error" ? "text-destructive" : "text-muted-foreground")}>
        {status === "success" && (
          <motion.span
            className="inline-flex items-center gap-1.5"
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={reducedMotion ? reduced : spring.playful}
          >
            <svg viewBox="0 0 16 16" {...stroke} strokeWidth={2.2} className="size-3.5 text-chart-3"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
            {successMessage}
          </motion.span>
        )}
        {status === "error" && errorMessage}
      </p>
    </form>
  );
}

function LocaleSwitch({ locales, locale, onLocaleChange, label }: { locales: FooterLocale[]; locale?: string; onLocaleChange?: (v: string) => void; label: string }) {
  const [inner, setInner] = React.useState(locales[0]?.value);
  const value = locale ?? inner;
  return (
    <label className="relative inline-flex items-center text-muted-foreground focus-within:text-foreground">
      <span className="sr-only">{label}</span>
      <svg viewBox="0 0 16 16" {...stroke} className="pointer-events-none absolute start-2.5 size-4">
        <circle cx="8" cy="8" r="6.25" />
        <path d="M1.75 8h12.5M8 1.75c1.8 1.9 2.7 4 2.7 6.25S9.8 12.35 8 14.25C6.2 12.35 5.3 10.25 5.3 8S6.2 3.65 8 1.75z" />
      </svg>
      <select
        value={value}
        onChange={(e) => {
          setInner(e.target.value);
          onLocaleChange?.(e.target.value);
        }}
        className={cn("h-9 cursor-pointer appearance-none rounded-lg border border-input bg-background ps-8 pe-8 text-sm text-foreground", focus)}
      >
        {locales.map((l) => (
          <option key={l.value} value={l.value}>{l.label}</option>
        ))}
      </select>
      <svg viewBox="0 0 16 16" {...stroke} className="pointer-events-none absolute end-2.5 size-3.5"><path d="m4 6 4 4 4-4" /></svg>
    </label>
  );
}

/** Site footer with link columns or a compact row, newsletter sign-up, social icons and a language switcher. */
export function Footer({
  variant = "columns",
  brand,
  description,
  columns = [],
  socials = [],
  newsletter,
  locales = [],
  locale,
  onLocaleChange,
  localeLabel = "Language",
  legal,
  legalLinks = [],
  className,
  ...props
}: FooterProps) {
  const reducedMotion = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.15 });
  const [armed, setArmed] = React.useState(false);
  React.useEffect(() => setArmed(true), []);
  const shown = !armed || inView;
  const reveal = (i: number) => ({
    initial: false as const,
    animate: shown ? { opacity: 1, y: 0 } : reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    transition: reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });
  const uid = React.useId();

  const socialList = socials.length > 0 && (
    <ul aria-label="Social links" className="flex items-center gap-1">
      {socials.map((s) => (
        <li key={s.href}>
          <a
            href={s.href}
            aria-label={s.label}
            className={cn("grid size-9 place-items-center rounded-lg text-muted-foreground transition-[color,transform] duration-(--duration-fast) hover:-translate-y-0.5 hover:text-foreground motion-reduce:hover:translate-y-0 [&>svg]:size-[18px]", focus)}
          >
            {s.icon}
          </a>
        </li>
      ))}
    </ul>
  );
  const legalRow = (legal || legalLinks.length > 0) && (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
      {legal && <p>{legal}</p>}
      {legalLinks.length > 0 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {legalLinks.map((l) => (
            <li key={l.href}><a href={l.href} className={linkCls}>{l.label}</a></li>
          ))}
        </ul>
      )}
    </div>
  );
  const localeSwitch = locales.length > 0 && <LocaleSwitch locales={locales} locale={locale} onLocaleChange={onLocaleChange} label={localeLabel} />;

  if (variant === "minimal") {
    const links = columns.flatMap((c) => c.links);
    return (
      <footer className={cn("border-t border-border bg-background text-foreground", className)} {...props}>
        <div ref={ref} className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-8">
          <motion.div {...reveal(0)} className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            {brand && <div className="flex items-center gap-2 font-semibold">{brand}</div>}
            {links.length > 0 && (
              <nav aria-label="Footer">
                <ul className="flex flex-wrap gap-x-6 gap-y-2">
                  {links.map((l) => (
                    <li key={l.href}><a href={l.href} className={linkCls}>{l.label}</a></li>
                  ))}
                </ul>
              </nav>
            )}
            {socialList}
          </motion.div>
          {newsletter && (
            <motion.div {...reveal(1)}><Newsletter {...newsletter} inline /></motion.div>
          )}
          <motion.div {...reveal(2)} className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
            {legalRow}
            {localeSwitch}
          </motion.div>
        </div>
      </footer>
    );
  }

  return (
    <footer className={cn("border-t border-border bg-background text-foreground", className)} {...props}>
      <div ref={ref} className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
          <motion.div {...reveal(0)} className="col-span-2 flex flex-col gap-5 lg:col-span-1">
            {brand && <div className="flex items-center gap-2 text-lg font-semibold">{brand}</div>}
            {description && <p className="max-w-xs text-sm text-muted-foreground">{description}</p>}
            {newsletter && <Newsletter {...newsletter} />}
            {socialList}
          </motion.div>
          {columns.map((c, i) => (
            <motion.nav key={c.title} aria-labelledby={`${uid}-${i}`} {...reveal(i + 1)}>
              <h3 id={`${uid}-${i}`} className="mb-4 text-sm font-medium">{c.title}</h3>
              <ul className="flex flex-col gap-2.5">
                {c.links.map((l) => (
                  <li key={l.href}><a href={l.href} className={linkCls}>{l.label}</a></li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </div>
        <motion.div {...reveal(columns.length + 1)} className="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          {legalRow}
          {localeSwitch}
        </motion.div>
      </div>
    </footer>
  );
}
