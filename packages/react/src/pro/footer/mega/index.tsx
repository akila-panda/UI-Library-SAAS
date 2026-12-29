"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, stagger } from "@/lib/motion";

export interface FooterLink {
  label: string;
  href: string;
  /** Small highlight next to the link, e.g. "New". */
  badge?: string;
  /** Opens in a new tab. */
  external?: boolean;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterSocial {
  /** Accessible name, e.g. "GitHub". */
  label: string;
  href: string;
  /** Icon. Falls back to the label's first letter. */
  icon?: React.ReactNode;
}

export interface FooterNewsletter {
  title: string;
  description?: string;
  placeholder?: string;
  submitLabel: string;
  successMessage: string;
  /** Called with a valid email. Throw to show an error. */
  onSubscribe: (email: string) => void | Promise<void>;
}

export interface FooterLocale {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}

export interface FooterMegaLabels {
  navigation: string;
  legal: string;
  social: string;
  newTab: string;
  emailLabel: string;
  emailError: string;
  genericError: string;
  subscribing: string;
}

const defaultLabels: FooterMegaLabels = {
  navigation: "Footer",
  legal: "Legal",
  social: "Social",
  newTab: "(opens in a new tab)",
  emailLabel: "Email address",
  emailError: "Enter a valid email address.",
  genericError: "Something went wrong. Try again.",
  subscribing: "Subscribing…",
};

export interface FooterMegaProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Logo or wordmark. */
  logo: React.ReactNode;
  /** Where the logo links to. */
  homeHref?: string;
  description?: React.ReactNode;
  /** Link columns. Three to five work best. */
  columns: FooterColumn[];
  socials?: FooterSocial[];
  newsletter?: FooterNewsletter;
  /** System status pill. The text carries the state; the dot is decoration. */
  status?: { label: string; href?: string; tone?: "ok" | "warn" | "down" };
  locale?: FooterLocale;
  /** Bottom-row links (terms, privacy, cookies…). */
  legal?: FooterLink[];
  copyright?: React.ReactNode;
  /** Extra content above the bottom row (app badges, certifications). */
  extra?: React.ReactNode;
  labels?: Partial<FooterMegaLabels>;
}

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-base) ease-(--ease-standard) group-aria-expanded:rotate-180" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 9 5 5 5-5" />
  </svg>
);

const toneClass = { ok: "bg-chart-3", warn: "bg-chart-4", down: "bg-destructive" } as const;

function LinkItem({ link, labels }: { link: FooterLink; labels: FooterMegaLabels }) {
  return (
    <a
      href={link.href}
      {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="inline-flex items-center gap-2 rounded-sm text-sm text-muted-foreground underline-offset-4 transition-colors duration-(--duration-instant) hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {link.label}
      {link.badge && (
        <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[0.6875rem] font-medium leading-none text-primary">{link.badge}</span>
      )}
      {link.external && <span className="sr-only">{labels.newTab}</span>}
    </a>
  );
}

function Column({ column, index, labels, reduced }: { column: FooterColumn; index: number; labels: FooterMegaLabels; reduced: boolean | null }) {
  const uid = React.useId();
  const [open, setOpen] = React.useState(false);
  const [toggled, setToggled] = React.useState(false);
  const list = (
    <ul className="m-0 grid list-none gap-3 p-0 pb-4 md:pb-0">
      {column.links.map((l) => (
        <li key={`${l.href}-${l.label}`}>
          <LinkItem link={l} labels={labels} />
        </li>
      ))}
    </ul>
  );

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        duration: reduced ? duration.fast : duration.slow,
        ease: reduced ? ease.standard : ease.enter,
        delay: reduced ? 0 : Math.min(index, stagger.maxItems) * stagger.base,
      }}
      className="border-b border-border md:border-0"
    >
      {/* md and up: a plain heading. Below md: a disclosure button (only one of the two is ever visible). */}
      <h3 className="mb-4 hidden text-sm font-semibold text-foreground md:block">{column.title}</h3>
      <h3 className="m-0 md:hidden">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${uid}-panel`}
          onClick={() => {
            setToggled(true);
            setOpen((o) => !o);
          }}
          className="group flex w-full items-center justify-between py-4 text-start text-sm font-semibold text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
        >
          {column.title}
          <ChevronIcon />
        </button>
      </h3>
      <div id={`${uid}-panel`} className={cn(open ? "block" : "hidden", "md:block")}>
        {/* Reveal uses clip-path + opacity; it only plays after the visitor toggles, never on desktop. */}
        <motion.div
          initial={toggled && open ? (reduced ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }) : false}
          animate={reduced ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
          transition={{ duration: reduced ? duration.fast : duration.base, ease: ease.enter }}
        >
          {list}
        </motion.div>
      </div>
    </motion.div>
  );
}

function Newsletter({ config, labels }: { config: FooterNewsletter; labels: FooterMegaLabels }) {
  const uid = React.useId();
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState("");
  const [state, setState] = React.useState<"idle" | "pending" | "done">("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError(labels.emailError);
      return;
    }
    setError("");
    setState("pending");
    try {
      await config.onSubscribe(email.trim());
      setState("done");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : labels.genericError);
      setState("idle");
    }
  };

  return (
    <div className="mt-8 max-w-sm">
      <h3 className="text-sm font-semibold text-foreground">{config.title}</h3>
      {config.description && <p className="mt-1 text-sm text-muted-foreground">{config.description}</p>}
      <div role="status" className={cn(state !== "done" && "sr-only")}>
        {state === "done" && (
          <p className="mt-3 rounded-[var(--radius)] border border-border bg-card px-3 py-2 text-sm text-foreground">
            {config.successMessage}
          </p>
        )}
      </div>
      {state !== "done" && (
        <form noValidate onSubmit={submit} className="mt-3">
          <label htmlFor={`${uid}-email`} className="sr-only">
            {labels.emailLabel}
          </label>
          <div className="flex gap-2">
            <input
              id={`${uid}-email`}
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={config.placeholder}
              aria-invalid={!!error}
              aria-describedby={`${uid}-error`}
              className="h-10 min-w-0 flex-1 rounded-[var(--radius)] border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:border-destructive"
            />
            <button
              type="submit"
              disabled={state === "pending"}
              aria-busy={state === "pending"}
              className="inline-flex h-10 shrink-0 items-center rounded-[var(--radius)] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
            >
              {state === "pending" ? labels.subscribing : config.submitLabel}
            </button>
          </div>
          {/* Reserved line: appearing/clearing errors must not shift the layout. */}
          <p id={`${uid}-error`} aria-live="polite" className="mt-1.5 min-h-5 text-sm leading-5 text-destructive">
            {error}
          </p>
        </form>
      )}
    </div>
  );
}

export function FooterMega({
  logo,
  homeHref = "/",
  description,
  columns,
  socials = [],
  newsletter,
  status,
  locale,
  legal = [],
  copyright,
  extra,
  labels: labelProp,
  className,
  ...props
}: FooterMegaProps) {
  const labels = { ...defaultLabels, ...labelProp };
  const reduced = useReducedMotion();

  return (
    <footer data-slot="footer-mega" className={cn("w-full border-t border-border bg-background text-foreground", className)} {...props}>
      <div className="mx-auto w-full max-w-7xl px-6 pt-14 pb-8 sm:pt-16">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <a href={homeHref} className="inline-flex items-center gap-2 rounded-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {logo}
            </a>
            {description && <p className="mt-4 max-w-xs text-sm text-muted-foreground">{description}</p>}
            {socials.length > 0 && (
              <ul aria-label={labels.social} className="m-0 mt-6 flex list-none flex-wrap gap-2 p-0">
                {socials.map((s) => (
                  <li key={s.href}>
                    <a
                      href={s.href}
                      aria-label={s.label}
                      className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span aria-hidden className="grid size-4 place-items-center text-xs font-medium">
                        {s.icon ?? Array.from(s.label)[0]}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {newsletter && <Newsletter config={newsletter} labels={labels} />}
          </div>

          <nav aria-label={labels.navigation} className="grid grid-cols-1 gap-x-8 gap-y-0 md:grid-cols-3 md:gap-y-10 lg:col-span-8 lg:grid-cols-4">
            {columns.map((c, i) => (
              <Column key={c.title} column={c} index={i} labels={labels} reduced={reduced} />
            ))}
          </nav>
        </div>

        {extra && <div className="mt-12">{extra}</div>}

        <div className="mt-12 flex flex-col gap-6 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-6">
            {copyright && <p className="m-0">{copyright}</p>}
            {legal.length > 0 && (
              <nav aria-label={labels.legal}>
                <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
                  {legal.map((l) => (
                    <li key={l.href}>
                      <LinkItem link={l} labels={labels} />
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {status && (
              <a
                href={status.href}
                className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span aria-hidden className={cn("size-2 rounded-full", toneClass[status.tone ?? "ok"])} />
                {status.label}
              </a>
            )}
            {locale && (
              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                <span className="sr-only">{locale.label}</span>
                <select
                  value={locale.value}
                  onChange={(e) => locale.onChange(e.target.value)}
                  className="h-8 rounded-[var(--radius)] border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {locale.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
