"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface FooterAction { label: string; href?: string; onClick?: React.MouseEventHandler<HTMLElement> }
export interface FooterLink { label: string; href: string }
export interface FooterColumn { title: string; links: FooterLink[] }
export interface FooterSocial { label: string; href: string; icon: React.ReactNode }

export interface FooterCtaProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  cta: { title: React.ReactNode; description?: React.ReactNode; primary?: FooterAction; secondary?: FooterAction };
  /** Shows an email form in the CTA panel. Resolve to succeed; return a string (or throw) to show an error. */
  onSubscribe?: (email: string) => Promise<void | string>;
  /** @default "you@company.com" */
  placeholder?: string;
  /** @default "Subscribe" */
  subscribeLabel?: string;
  /** @default "Thanks! Check your inbox to confirm." */
  successMessage?: React.ReactNode;
  logo?: React.ReactNode;
  tagline?: React.ReactNode;
  columns: FooterColumn[];
  socials?: FooterSocial[];
  /** Copyright line. */
  legal?: React.ReactNode;
  legalLinks?: FooterLink[];
  /** Large decorative text behind the bottom row. */
  wordmark?: string;
  status?: { label: string; href?: string; tone?: "ok" | "warn" };
  /** @default true */
  backToTop?: boolean;
}

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const link = cn("rounded text-sm text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground", ring);

function Btn({ a, primary }: { a: FooterAction; primary?: boolean }) {
  const cls = cn("inline-flex h-11 items-center justify-center rounded-lg px-5 text-sm font-medium transition-colors duration-(--duration-instant)", ring,
    primary ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-background hover:bg-muted");
  return a.href ? <a href={a.href} onClick={a.onClick as React.MouseEventHandler<HTMLAnchorElement>} className={cls}>{a.label}</a>
    : <button type="button" onClick={a.onClick as React.MouseEventHandler<HTMLButtonElement>} className={cls}>{a.label}</button>;
}

export function FooterCta({
  cta, onSubscribe, placeholder = "you@company.com", subscribeLabel = "Subscribe", successMessage = "Thanks! Check your inbox to confirm.",
  logo, tagline, columns, socials = [], legal, legalLinks = [], wordmark, status, backToTop = true, className, ...props
}: FooterCtaProps) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const panelRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [email, setEmail] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [fine, setFine] = React.useState(false);
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, spring.gentle), sy = useSpring(py, spring.gentle);
  React.useEffect(() => setFine(window.matchMedia("(hover: hover) and (pointer: fine)").matches), []);

  const onMove = (e: React.PointerEvent) => {
    if (!fine || reduce || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    px.set(e.clientX - r.left - 200);
    py.set(e.clientY - r.top - 200);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError(email ? "Enter a valid email address." : "Enter your email.");
      inputRef.current?.focus();
      return;
    }
    setError(null); setBusy(true);
    try {
      const res = await onSubscribe?.(email);
      if (typeof res === "string") setError(res); else setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.");
    } finally { setBusy(false); }
  };

  const view = { once: true, margin: "0px 0px -10% 0px" } as const;
  const rise = reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal };

  return (
    <footer className={cn("w-full bg-background text-foreground", className)} {...props}>
      <div className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
        <motion.div ref={panelRef} onPointerMove={onMove} initial={rise} whileInView={{ opacity: 1, y: 0 }} viewport={view} transition={reduce ? reducedTransition : spring.gentle}
          className="relative isolate overflow-hidden rounded-[calc(var(--radius)+0.5rem)] border border-border bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
          <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-60 [background-image:radial-gradient(var(--border)_1.25px,transparent_1.25px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
          {fine && !reduce && <motion.div aria-hidden="true" className="pointer-events-none absolute start-0 top-0 -z-10 size-[25rem] rounded-full bg-primary/20 blur-3xl" style={{ x: sx, y: sy }} />}
          <h2 className="mx-auto max-w-2xl text-balance text-3xl font-semibold tracking-tight sm:text-5xl">{cta.title}</h2>
          {cta.description && <p className="mx-auto mt-4 max-w-xl text-pretty text-muted-foreground sm:text-lg">{cta.description}</p>}

          {onSubscribe && (
            <div className="mx-auto mt-8 w-full max-w-md" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                {done ? (
                  <motion.p key="ok" className="inline-flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-3 text-sm font-medium"
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} animate={{ opacity: 1, y: 0 }} transition={reduce ? reducedTransition : spring.snappy}>
                    <motion.span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"
                      initial={reduce ? { opacity: 0 } : { clipPath: "inset(0 100% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0)" }} transition={reduce ? reducedTransition : { duration: duration.slow, ease: ease.enter }}>
                      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
                    </motion.span>
                    {successMessage}
                  </motion.p>
                ) : (
                  <motion.form key="form" onSubmit={submit} noValidate exit={{ opacity: 0, transition: { duration: duration.fast } }} className="flex flex-col gap-2 sm:flex-row sm:items-start">
                    <div className="flex-1 text-start">
                      <label htmlFor={`${uid}-email`} className="sr-only">Email address</label>
                      <input id={`${uid}-email`} ref={inputRef} type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(null); }} placeholder={placeholder}
                        aria-invalid={!!error} aria-describedby={error ? `${uid}-err` : undefined}
                        className={cn("h-11 w-full rounded-lg border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", error ? "border-destructive" : "border-border hover:border-ring/60")} />
                      {error && <p id={`${uid}-err`} role="alert" className="mt-1.5 text-sm text-destructive">{error}</p>}
                    </div>
                    <button type="submit" disabled={busy} aria-busy={busy} className={cn("inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70", ring)}>{busy ? "Subscribing…" : subscribeLabel}</button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          )}

          {(cta.primary || cta.secondary) && (
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
              {cta.primary && <Btn a={cta.primary} primary />}
              {cta.secondary && <Btn a={cta.secondary} />}
            </div>
          )}
        </motion.div>

        <div className="grid gap-10 py-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,2fr)]">
          <div className="max-w-sm">
            {logo && <div className="flex items-center gap-2 text-lg font-semibold">{logo}</div>}
            {tagline && <p className="mt-3 text-sm text-muted-foreground">{tagline}</p>}
            {socials.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-1" aria-label="Social links">
                {socials.map((s) => (
                  <li key={s.href}><a href={s.href} aria-label={s.label} className={cn("grid size-9 place-items-center rounded-lg text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground [&>svg]:size-[18px]", ring)}>{s.icon}</a></li>
                ))}
              </ul>
            )}
            {status && (
              <a href={status.href} className={cn("mt-5 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground", ring)}>
                <span aria-hidden="true" className={cn("size-2 rounded-full", status.tone === "warn" ? "bg-chart-4" : "bg-primary")} />{status.label}
              </a>
            )}
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-4">
            {columns.map((c, i) => (
              <motion.div key={c.title} initial={rise} whileInView={{ opacity: 1, y: 0 }} viewport={view}
                transition={reduce ? reducedTransition : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}>
                <h3 className="text-sm font-semibold">{c.title}</h3>
                <ul className="mt-3 flex flex-col gap-2">{c.links.map((l) => <li key={l.href + l.label}><a href={l.href} className={link}>{l.label}</a></li>)}</ul>
              </motion.div>
            ))}
          </nav>
        </div>
      </div>

      <div className="relative overflow-hidden border-t border-border">
        {wordmark && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -bottom-[0.22em] select-none text-center text-[clamp(5rem,22vw,18rem)] font-bold leading-none tracking-tighter text-foreground/[0.04]">{wordmark}</div>
        )}
        <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-sm text-muted-foreground sm:flex-row sm:px-6">
          <p>{legal}</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            {legalLinks.map((l) => <a key={l.href} href={l.href} className={link}>{l.label}</a>)}
            {backToTop && (
              <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })} className={cn(link, "inline-flex items-center gap-1.5")}>
                Back to top
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 13V3m0 0L3.5 7.5M8 3l4.5 4.5" /></svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
