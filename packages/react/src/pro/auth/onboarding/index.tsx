"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export interface OnboardingGoal { id: string; label: string; description?: string }

export interface OnboardingData {
  name: string;
  email: string;
  password: string;
  workspace: string;
  slug: string;
  size: string;
  goals: string[];
  invites: string[];
}

export interface OnboardingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** Called once with everything, after the last step. Resolve to finish; return a string (or throw) to show an error. */
  onComplete?: (data: OnboardingData) => Promise<void | string>;
  onStepChange?: (step: number) => void;
  goals?: OnboardingGoal[];
  teamSizes?: string[];
  /** Shown before the workspace URL input, e.g. `"acme.app/"`. */
  slugPrefix?: string;
  /** @default 5 */
  maxInvites?: number;
  logo?: React.ReactNode;
  /** 0-based. @default 0 */
  initialStep?: number;
  /** Button on the final screen. */
  onDone?: () => void;
  copy?: Partial<{ doneTitle: string; doneDescription: string; doneAction: string }>;
}

const STEPS = ["Account", "Workspace", "Goals", "Team"] as const;
const email = z.string().min(1, "Enter an email.").email("Enter a valid email address.");
const schemas = [
  z.object({ name: z.string().trim().min(2, "Enter your name."), email, password: z.string().min(8, "Use at least 8 characters.") }),
  z.object({ workspace: z.string().trim().min(2, "Name your workspace."), slug: z.string().regex(/^[a-z0-9-]{3,}$/, "Use 3+ lowercase letters, numbers or dashes."), size: z.string().min(1, "Choose a team size.") }),
  z.object({ goals: z.array(z.string()).min(1, "Pick at least one goal.") }),
  z.object({}),
];
const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const inputCls = (bad: boolean) => cn("h-10 w-full rounded-lg border bg-background px-3 text-sm transition-colors duration-(--duration-instant) placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", bad ? "border-destructive" : "border-border hover:border-ring/60");

const defaultGoals: OnboardingGoal[] = [
  { id: "ship", label: "Ship faster", description: "Cut review and release time" },
  { id: "track", label: "Track work", description: "See progress across teams" },
  { id: "report", label: "Report to leadership", description: "Dashboards and summaries" },
  { id: "automate", label: "Automate busywork", description: "Rules and integrations" },
];

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      {children}
      {error && <p id={`${id}-e`} role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function Onboarding({
  onComplete, onStepChange, goals = defaultGoals, teamSizes = ["Just me", "2–10", "11–50", "51+"], slugPrefix = "", maxInvites = 5, logo, initialStep = 0, onDone, copy, className, ...props
}: OnboardingProps) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const [step, setStep] = React.useState(Math.min(initialStep, STEPS.length - 1));
  const [done, setDone] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);
  const [invites, setInvites] = React.useState<string[]>([]);
  const [draft, setDraft] = React.useState("");
  const [inviteErr, setInviteErr] = React.useState<string | null>(null);
  const [formErr, setFormErr] = React.useState<string | null>(null);
  const [show, setShow] = React.useState(false);
  const dir = React.useRef(1);
  const first = React.useRef(true);
  const stepRef = React.useRef(step);
  stepRef.current = step;
  const slugTouched = React.useRef(false);
  React.useEffect(() => { if (rootRef.current) setRtl(getComputedStyle(rootRef.current).direction === "rtl"); }, []);

  const { register, handleSubmit, getValues, setValue, watch, formState: { errors, isSubmitting } } = useForm<OnboardingData>({
    mode: "onTouched",
    defaultValues: { name: "", email: "", password: "", workspace: "", slug: "", size: "", goals: [] },
    resolver: async (values) => {
      const v = { ...values, goals: Array.isArray(values.goals) ? values.goals : values.goals ? [values.goals as unknown as string] : [] };
      const r = schemas[stepRef.current].safeParse(v);
      if (r.success) return { values: v as OnboardingData, errors: {} };
      const errs: Record<string, { type: string; message: string }> = {};
      for (const i of r.error.issues) { const k = String(i.path[0]); if (!errs[k]) errs[k] = { type: i.code, message: i.message }; }
      return { values: {}, errors: errs };
    },
  });

  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    headingRef.current?.focus({ preventScroll: true });
  }, [step, done]);

  const goTo = (n: number) => { dir.current = n > step ? 1 : -1; setStep(n); setFormErr(null); onStepChange?.(n); };
  const pw = watch("password") ?? "";
  const workspace = watch("workspace");
  React.useEffect(() => { if (!slugTouched.current) setValue("slug", slugify(workspace ?? "")); }, [workspace, setValue]);

  const finish = async () => {
    const v = { ...getValues(), invites } as OnboardingData;
    try {
      const res = await onComplete?.(v);
      if (typeof res === "string") return setFormErr(res);
      dir.current = 1; setDone(true);
    } catch (e) { setFormErr(e instanceof Error ? e.message : "Something went wrong. Try again."); }
  };
  const next = handleSubmit(async () => { if (step < STEPS.length - 1) goTo(step + 1); else await finish(); });

  const addInvite = () => {
    const v = draft.trim();
    if (!v) return;
    if (!email.safeParse(v).success) return setInviteErr("Enter a valid email address.");
    if (invites.includes(v)) return setInviteErr("Already added.");
    if (invites.length >= maxInvites) return setInviteErr(`You can invite up to ${maxInvites} people now.`);
    setInvites([...invites, v]); setDraft(""); setInviteErr(null);
  };

  const slide = dir.current * (rtl ? -1 : 1);
  const pane = {
    enter: (s: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: s * distance.reveal }),
    center: { opacity: 1, x: 0, transition: reduce ? reducedTransition : spring.snappy },
    exit: (s: number) => ({ opacity: 0, ...(reduce ? {} : { x: -s * distance.reveal }), transition: reduce ? reducedTransition : { duration: duration.fast, ease: ease.exit } }),
  };
  const ariaErr = (k: keyof OnboardingData) => ({ "aria-invalid": !!errors[k], "aria-describedby": errors[k] ? `${uid}-${k}-e` : undefined });
  const msg = (k: keyof OnboardingData) => errors[k]?.message as string | undefined;
  const strength = Math.min(4, (pw.length >= 8 ? 1 : 0) + (pw.length >= 12 ? 1 : 0) + (/[a-z]/.test(pw) && /[A-Z]/.test(pw) ? 1 : 0) + (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw) ? 1 : 0));
  const c = { doneTitle: "You're all set", doneDescription: "Your workspace is ready.", doneAction: "Go to dashboard", ...copy };

  return (
    <div ref={rootRef} className={cn("mx-auto w-full max-w-lg rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-lg shadow-foreground/5 sm:p-8", className)} {...props}>
      {logo && <div className="mb-6 flex items-center gap-2 font-semibold">{logo}</div>}

      {!done && (
        <nav aria-label="Progress" className="mb-8">
          <ol className="flex items-center">
            {STEPS.map((label, i) => (
              <li key={label} className={cn("flex items-center", i < STEPS.length - 1 && "flex-1")} aria-current={i === step ? "step" : undefined}>
                <span className="flex items-center gap-2">
                  <span className={cn("grid size-7 shrink-0 place-items-center rounded-full border text-xs font-semibold tabular-nums transition-colors duration-(--duration-base)", i < step ? "border-transparent bg-primary text-primary-foreground" : i === step ? "border-primary text-primary" : "border-border text-muted-foreground")}>
                    {i < step ? <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg> : i + 1}
                  </span>
                  <span className={cn("hidden text-sm sm:inline", i === step ? "font-medium" : "text-muted-foreground")}>{label}<span className="sr-only">{i < step ? " (completed)" : ""}</span></span>
                </span>
                {i < STEPS.length - 1 && (
                  <span className="mx-3 h-px flex-1 overflow-hidden bg-border" aria-hidden="true">
                    <motion.span className="block h-full origin-left bg-primary rtl:origin-right" initial={false} animate={{ scaleX: i < step ? 1 : 0 }} transition={reduce ? reducedTransition : spring.snappy} />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <p className="sr-only" aria-live="polite">{done ? "Onboarding complete" : `Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}</p>

      <AnimatePresence mode="wait" initial={false} custom={slide}>
        <motion.div key={done ? "done" : step} custom={slide} variants={pane} initial="enter" animate="center" exit="exit">
          {done ? (
            <div className="flex flex-col items-center py-4 text-center">
              <motion.span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"
                initial={reduce ? { opacity: 0 } : { clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0%)" }}
                transition={reduce ? reducedTransition : { duration: duration.slow, ease: ease.enter }}>
                <svg viewBox="0 0 16 16" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
              </motion.span>
              <h1 ref={headingRef} tabIndex={-1} className="mt-4 text-2xl font-semibold tracking-tight focus-visible:outline-none">{c.doneTitle}</h1>
              <p className="mt-2 text-sm text-muted-foreground">{c.doneDescription}</p>
              <button type="button" onClick={onDone} className={cn("mt-6 inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90", ring)}>{c.doneAction}</button>
            </div>
          ) : (
            <form onSubmit={next} noValidate className="flex flex-col gap-4">
              {step === 0 && (<>
                <header><h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight focus-visible:outline-none">Create your account</h1><p className="mt-1.5 text-sm text-muted-foreground">It takes about a minute.</p></header>
                <Field id={`${uid}-name`} label="Name" error={msg("name")}><input id={`${uid}-name`} autoComplete="name" className={inputCls(!!errors.name)} {...register("name")} {...ariaErr("name")} /></Field>
                <Field id={`${uid}-email`} label="Work email" error={msg("email")}><input id={`${uid}-email`} type="email" autoComplete="email" className={inputCls(!!errors.email)} {...register("email")} {...ariaErr("email")} /></Field>
                <Field id={`${uid}-password`} label="Password" error={msg("password")}>
                  <div className="relative">
                    <input id={`${uid}-password`} type={show ? "text" : "password"} autoComplete="new-password" className={cn(inputCls(!!errors.password), "pe-16")} {...register("password")} {...ariaErr("password")} />
                    <button type="button" aria-pressed={show} onClick={() => setShow((s) => !s)} className={cn("absolute end-1 top-1 h-8 rounded-md px-2 text-xs font-medium text-muted-foreground hover:text-foreground", ring)}>{show ? "Hide" : "Show"}</button>
                  </div>
                  <div className="mt-1 flex gap-1" aria-hidden="true">{[1, 2, 3, 4].map((i) => <span key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-muted"><motion.span className={cn("block h-full origin-left rounded-full rtl:origin-right", strength <= 1 ? "bg-destructive" : strength === 2 ? "bg-chart-4" : "bg-primary")} initial={false} animate={{ scaleX: strength >= i ? 1 : 0 }} transition={reduce ? reducedTransition : spring.snappy} /></span>)}</div>
                  <p className="text-xs text-muted-foreground" aria-live="polite">{pw ? `Strength: ${["Too short", "Weak", "Fair", "Good", "Strong"][strength]}` : "Use 8+ characters."}</p>
                </Field>
              </>)}

              {step === 1 && (<>
                <header><h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight focus-visible:outline-none">Set up your workspace</h1><p className="mt-1.5 text-sm text-muted-foreground">This is where your team will work.</p></header>
                <Field id={`${uid}-workspace`} label="Workspace name" error={msg("workspace")}><input id={`${uid}-workspace`} className={inputCls(!!errors.workspace)} placeholder="Acme Inc." {...register("workspace")} {...ariaErr("workspace")} /></Field>
                <Field id={`${uid}-slug`} label="Workspace URL" error={msg("slug")}>
                  <div className={cn("flex items-center overflow-hidden rounded-lg border bg-background focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring", errors.slug ? "border-destructive" : "border-border")}>
                    {slugPrefix && <span className="ps-3 text-sm text-muted-foreground" dir="ltr">{slugPrefix}</span>}
                    <input id={`${uid}-slug`} dir="ltr" className="h-10 min-w-0 flex-1 bg-transparent px-3 text-sm focus:outline-none" {...register("slug", { onChange: () => { slugTouched.current = true; } })} {...ariaErr("slug")} />
                  </div>
                </Field>
                <fieldset className="flex flex-col gap-1.5" aria-describedby={errors.size ? `${uid}-size-e` : undefined}>
                  <legend className="mb-1.5 text-sm font-medium">Team size</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {teamSizes.map((s) => (
                      <label key={s} className="relative cursor-pointer">
                        <input type="radio" value={s} className="peer sr-only" {...register("size")} />
                        <span className="flex h-10 items-center justify-center rounded-lg border border-border text-sm transition-colors duration-(--duration-instant) hover:bg-muted peer-checked:border-primary peer-checked:bg-primary/10 peer-checked:font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">{s}</span>
                      </label>
                    ))}
                  </div>
                  {errors.size && <p id={`${uid}-size-e`} role="alert" className="text-sm text-destructive">{msg("size")}</p>}
                </fieldset>
              </>)}

              {step === 2 && (<>
                <header><h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight focus-visible:outline-none">What do you want to do first?</h1><p className="mt-1.5 text-sm text-muted-foreground">Pick all that apply. We'll tailor your setup.</p></header>
                <fieldset aria-describedby={errors.goals ? `${uid}-goals-e` : undefined}>
                  <legend className="sr-only">Goals</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {goals.map((g) => (
                      <label key={g.id} className="relative cursor-pointer">
                        <input type="checkbox" value={g.id} className="peer sr-only" {...register("goals")} />
                        <span className="flex h-full flex-col gap-0.5 rounded-lg border border-border p-3 text-sm transition-colors duration-(--duration-instant) hover:bg-muted peer-checked:border-primary peer-checked:bg-primary/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
                          <span className="font-medium">{g.label}</span>
                          {g.description && <span className="text-muted-foreground">{g.description}</span>}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.goals && <p id={`${uid}-goals-e`} role="alert" className="mt-2 text-sm text-destructive">{msg("goals")}</p>}
                </fieldset>
              </>)}

              {step === 3 && (<>
                <header><h1 ref={headingRef} tabIndex={-1} className="text-2xl font-semibold tracking-tight focus-visible:outline-none">Invite your team</h1><p className="mt-1.5 text-sm text-muted-foreground">Add up to {maxInvites} people now. You can skip this.</p></header>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`${uid}-inv`} className="text-sm font-medium">Email address</label>
                  <div className="flex gap-2">
                    <input id={`${uid}-inv`} type="email" value={draft} onChange={(e) => { setDraft(e.target.value); setInviteErr(null); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addInvite(); } }}
                      className={inputCls(!!inviteErr)} placeholder="teammate@company.com" aria-invalid={!!inviteErr} aria-describedby={inviteErr ? `${uid}-inv-e` : undefined} />
                    <button type="button" onClick={addInvite} className={cn("h-10 shrink-0 rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted", ring)}>Add</button>
                  </div>
                  {inviteErr && <p id={`${uid}-inv-e`} role="alert" className="text-sm text-destructive">{inviteErr}</p>}
                </div>
                <ul className="flex flex-col gap-1.5" aria-label="People to invite">
                  <AnimatePresence initial={false}>
                    {invites.map((e) => (
                      <motion.li key={e} layout={!reduce} className="flex items-center justify-between gap-2 rounded-lg bg-muted px-3 py-1.5 text-sm"
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: duration.fast } }} transition={reduce ? reducedTransition : spring.snappy}>
                        <span className="truncate">{e}</span>
                        <button type="button" aria-label={`Remove ${e}`} onClick={() => setInvites(invites.filter((x) => x !== e))} className={cn("grid size-7 shrink-0 place-items-center rounded-md text-muted-foreground hover:text-foreground", ring)}>
                          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </>)}

              <div role="alert" className={formErr ? "rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" : "sr-only"}>{formErr}</div>

              <div className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                {step > 0 ? <button type="button" onClick={() => goTo(step - 1)} className={cn("inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted", ring)}>Back</button> : <span />}
                <div className="flex flex-col-reverse gap-2 sm:flex-row">
                  {step === STEPS.length - 1 && invites.length === 0 && (
                    <button type="submit" disabled={isSubmitting} className={cn("inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-muted-foreground hover:text-foreground", ring)}>Skip for now</button>
                  )}
                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className={cn("inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70", ring)}>
                    {isSubmitting ? "Working…" : step === STEPS.length - 1 ? (invites.length ? `Send ${invites.length} invite${invites.length > 1 ? "s" : ""} & finish` : "Finish") : "Continue"}
                  </button>
                </div>
              </div>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
