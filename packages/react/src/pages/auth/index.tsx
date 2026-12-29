"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring } from "@/lib/motion";

export type AuthMode = "login" | "signup";

export interface LoginValues {
  email: string;
  password: string;
  remember: boolean;
}
export interface SignupValues {
  name: string;
  email: string;
  password: string;
}
export interface AuthProvider {
  id: string;
  label: string;
  /** Decorative icon. */
  icon?: React.ReactNode;
}

export interface AuthLabels {
  loginTitle: string;
  loginSubtitle: string;
  signupTitle: string;
  signupSubtitle: string;
  name: string;
  email: string;
  password: string;
  remember: string;
  forgot: string;
  login: string;
  signup: string;
  working: string;
  continueWith: string;
  orEmail: string;
  noAccount: string;
  haveAccount: string;
  showPassword: string;
  hidePassword: string;
  terms: string;
  nameError: string;
  emailError: string;
  passwordRequired: string;
  passwordLength: string;
  termsError: string;
  submitError: string;
  strength: string;
  strengthLevels: [string, string, string, string];
}

const defaultLabels: AuthLabels = {
  loginTitle: "Welcome back",
  loginSubtitle: "Log in to continue.",
  signupTitle: "Create your account",
  signupSubtitle: "It takes less than a minute.",
  name: "Name",
  email: "Email",
  password: "Password",
  remember: "Remember me",
  forgot: "Forgot password?",
  login: "Log in",
  signup: "Create account",
  working: "Please wait…",
  continueWith: "Continue with {provider}",
  orEmail: "or continue with email",
  noAccount: "No account yet?",
  haveAccount: "Already have an account?",
  showPassword: "Show password",
  hidePassword: "Hide password",
  terms: "I agree to the terms and privacy policy",
  nameError: "Enter your name (at least 2 characters).",
  emailError: "Enter a valid email address.",
  passwordRequired: "Enter your password.",
  passwordLength: "Use at least 8 characters.",
  termsError: "You need to accept the terms to continue.",
  submitError: "Something went wrong. Please try again.",
  strength: "Password strength",
  strengthLevels: ["Weak", "Fair", "Good", "Strong"],
};

export interface AuthPageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** "card": centred card. "split": form beside a visual panel from `lg` up. @default "card" */
  variant?: "card" | "split";
  /** Controlled mode. */
  mode?: AuthMode;
  /** Initial mode when uncontrolled. @default "login" */
  defaultMode?: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
  /** OAuth buttons. Pass your own icons; none are bundled. */
  providers?: AuthProvider[];
  onOAuth?: (providerId: string) => void | Promise<void>;
  /** Called with validated values; throw to show the error message. No backend is bundled. */
  onLogin: (values: LoginValues) => void | Promise<void>;
  onSignup: (values: SignupValues) => void | Promise<void>;
  /** Called after a handler resolves, e.g. to redirect. */
  onSuccess?: (mode: AuthMode) => void;
  /** Link target for "Forgot password?". @default "#" */
  forgotHref?: string;
  /** Brand slot above the heading. */
  logo?: React.ReactNode;
  /** Label for the terms checkbox on signup. */
  terms?: React.ReactNode;
  /** Content of the visual panel in the split variant. A decorative default is used when omitted. */
  visual?: React.ReactNode;
  /** Override any UI string (translations). */
  labels?: Partial<AuthLabels>;
}

const control =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-instant) aria-[invalid=true]:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primaryBtn =
  "inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const ghostBtn =
  "inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const linkBtn =
  "rounded font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function score(pw: string) {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.max(1, Math.min(4, s));
}
const levelColor = ["", "bg-destructive", "bg-chart-4", "bg-chart-3", "bg-primary"];

function Field({ id, label, error, aside, children }: { id: string; label: string; error?: string; aside?: React.ReactNode; children: React.ReactNode }) {
  const reducedMotion = useReducedMotion();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {aside}
      </div>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.p
            key="e"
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

function Strength({ value, l }: { value: number; l: AuthLabels }) {
  const reducedMotion = useReducedMotion();
  const text = value ? l.strengthLevels[value - 1] : "";
  return (
    <div className="flex flex-col gap-1.5">
      <div role="meter" aria-label={l.strength} aria-valuemin={0} aria-valuemax={4} aria-valuenow={value} aria-valuetext={text || undefined} className="flex gap-1">
        {[1, 2, 3, 4].map((seg) => (
          <span key={seg} aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.span
              className={cn("block size-full origin-left rounded-full rtl:origin-right", levelColor[value] || "bg-muted")}
              initial={false}
              animate={{ scaleX: seg <= value ? 1 : 0 }}
              transition={reducedMotion ? { duration: 0 } : { duration: duration.base, ease: ease.standard }}
            />
          </span>
        ))}
      </div>
      <p className="min-h-4 text-xs text-muted-foreground" aria-live="polite">
        {text ? `${l.strength}: ${text}` : ""}
      </p>
    </div>
  );
}

function PasswordInput({ id, l, invalid, describedBy, autoComplete, inputProps }: { id: string; l: AuthLabels; invalid: boolean; describedBy?: string; autoComplete: string; inputProps: React.ComponentProps<"input"> }) {
  const [shown, setShown] = React.useState(false);
  return (
    <div className="relative">
      <input id={id} type={shown ? "text" : "password"} autoComplete={autoComplete} aria-invalid={invalid} aria-describedby={describedBy} className={cn(control, "pe-11")} {...inputProps} />
      <button
        type="button"
        aria-pressed={shown}
        aria-label={shown ? l.hidePassword : l.showPassword}
        onClick={() => setShown((s) => !s)}
        className="absolute end-1 top-1 inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
          {shown ? null : <path d="M4 4l16 16" />}
        </svg>
      </button>
    </div>
  );
}

type LoginForm = { email: string; password: string; remember: boolean };
type SignupForm = { name: string; email: string; password: string; terms: boolean };

function LoginFormView({ l, forgotHref, onLogin, onSuccess }: { l: AuthLabels; forgotHref: string; onLogin: AuthPageProps["onLogin"]; onSuccess?: () => void }) {
  const uid = React.useId().replace(/:/g, "");
  const schema = React.useMemo(() => z.object({ email: z.string().trim().pipe(z.email(l.emailError)), password: z.string().min(1, l.passwordRequired), remember: z.boolean() }), [l.emailError, l.passwordRequired]);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(schema) as unknown as Resolver<LoginForm>, mode: "onTouched", defaultValues: { email: "", password: "", remember: false } });
  const [error, setError] = React.useState<string | null>(null);

  return (
    <form
      noValidate
      aria-busy={isSubmitting || undefined}
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await onLogin(v);
          onSuccess?.();
        } catch {
          setError(l.submitError);
        }
      })}
    >
      <Field id={`${uid}-email`} label={l.email} error={errors.email?.message}>
        <input id={`${uid}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-error` : undefined} className={control} {...register("email")} />
      </Field>
      <Field
        id={`${uid}-password`}
        label={l.password}
        error={errors.password?.message}
        aside={
          <a href={forgotHref} className="rounded text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            {l.forgot}
          </a>
        }
      >
        <PasswordInput id={`${uid}-password`} l={l} autoComplete="current-password" invalid={!!errors.password} describedBy={errors.password ? `${uid}-password-error` : undefined} inputProps={register("password")} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 rounded accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" {...register("remember")} />
        {l.remember}
      </label>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={isSubmitting} className={primaryBtn}>
        {isSubmitting ? l.working : l.login}
      </button>
    </form>
  );
}

function SignupFormView({ l, terms, onSignup, onSuccess }: { l: AuthLabels; terms: React.ReactNode; onSignup: AuthPageProps["onSignup"]; onSuccess?: () => void }) {
  const uid = React.useId().replace(/:/g, "");
  const schema = React.useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, l.nameError),
        email: z.string().trim().pipe(z.email(l.emailError)),
        password: z.string().min(8, l.passwordLength),
        terms: z.boolean().refine((v) => v, l.termsError),
      }),
    [l.nameError, l.emailError, l.passwordLength, l.termsError],
  );
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({ resolver: zodResolver(schema) as unknown as Resolver<SignupForm>, mode: "onTouched", defaultValues: { name: "", email: "", password: "", terms: false } });
  const [error, setError] = React.useState<string | null>(null);
  const pw = watch("password") ?? "";

  return (
    <form
      noValidate
      aria-busy={isSubmitting || undefined}
      className="flex flex-col gap-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await onSignup({ name: v.name, email: v.email, password: v.password });
          onSuccess?.();
        } catch {
          setError(l.submitError);
        }
      })}
    >
      <Field id={`${uid}-name`} label={l.name} error={errors.name?.message}>
        <input id={`${uid}-name`} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-error` : undefined} className={control} {...register("name")} />
      </Field>
      <Field id={`${uid}-email`} label={l.email} error={errors.email?.message}>
        <input id={`${uid}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-error` : undefined} className={control} {...register("email")} />
      </Field>
      <div className="flex flex-col gap-2">
        <Field id={`${uid}-password`} label={l.password} error={errors.password?.message}>
          <PasswordInput id={`${uid}-password`} l={l} autoComplete="new-password" invalid={!!errors.password} describedBy={errors.password ? `${uid}-password-error` : undefined} inputProps={register("password")} />
        </Field>
        <Strength value={score(pw)} l={l} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" aria-invalid={!!errors.terms} aria-describedby={errors.terms ? `${uid}-terms-error` : undefined} className="mt-0.5 size-4 shrink-0 rounded accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" {...register("terms")} />
          <span>{terms}</span>
        </label>
        {errors.terms ? (
          <p id={`${uid}-terms-error`} className="text-sm text-destructive">
            {errors.terms.message}
          </p>
        ) : null}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={isSubmitting} className={primaryBtn}>
        {isSubmitting ? l.working : l.signup}
      </button>
    </form>
  );
}

function DefaultVisual() {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg aria-hidden="true" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" fill="none">
      <defs>
        <pattern id={`${uid}-dots`} width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.2" className="fill-primary-foreground" opacity="0.35" />
        </pattern>
        <radialGradient id={`${uid}-fade`} cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="white" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
        <mask id={`${uid}-mask`}>
          <rect width="400" height="400" fill={`url(#${uid}-fade)`} />
        </mask>
      </defs>
      <rect width="400" height="400" fill={`url(#${uid}-dots)`} mask={`url(#${uid}-mask)`} />
      <circle cx="320" cy="80" r="120" className="fill-primary-foreground" opacity="0.08" />
      <circle cx="60" cy="340" r="160" className="fill-primary-foreground" opacity="0.06" />
    </svg>
  );
}

export function AuthPage({
  variant = "card",
  mode: modeProp,
  defaultMode = "login",
  onModeChange,
  providers = [],
  onOAuth,
  onLogin,
  onSignup,
  onSuccess,
  forgotHref = "#",
  logo,
  terms,
  visual,
  labels,
  className,
  ...props
}: AuthPageProps) {
  const l = { ...defaultLabels, ...labels };
  const reducedMotion = useReducedMotion();
  const [inner, setInner] = React.useState<AuthMode>(defaultMode);
  const mode = modeProp ?? inner;
  const dirRef = React.useRef(1);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const first = React.useRef(true);
  const [rtl, setRtl] = React.useState(false);

  React.useEffect(() => {
    if (panelRef.current) setRtl(getComputedStyle(panelRef.current).direction === "rtl");
  }, []);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    panelRef.current?.querySelector<HTMLElement>("input")?.focus();
  }, [mode]);

  const switchMode = (m: AuthMode) => {
    dirRef.current = m === "signup" ? 1 : -1;
    setInner(m);
    onModeChange?.(m);
  };

  const slide = (d: number) => (reducedMotion ? 0 : d * distance.reveal * (rtl ? -1 : 1));
  const variants = {
    enter: (d: number) => ({ opacity: 0, x: slide(d) }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: -slide(d), transition: { duration: duration.fast, ease: ease.exit } }),
  };

  const isLogin = mode === "login";
  const panel = (
    <div ref={panelRef} className="w-full max-w-sm">
      <AnimatePresence mode="wait" initial={false} custom={dirRef.current}>
        <motion.div key={mode} custom={dirRef.current} variants={variants} initial="enter" animate="center" exit="exit" transition={reducedMotion ? reduced : spring.snappy} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            {logo ? <div className="mb-2">{logo}</div> : null}
            <h1 className="text-2xl font-semibold tracking-tight">{isLogin ? l.loginTitle : l.signupTitle}</h1>
            <p className="text-sm text-muted-foreground">{isLogin ? l.loginSubtitle : l.signupSubtitle}</p>
          </div>

          {providers.length ? (
            <>
              <div className="flex flex-col gap-2">
                {providers.map((p) => (
                  <button key={p.id} type="button" className={ghostBtn} onClick={() => onOAuth?.(p.id)}>
                    {p.icon ? (
                      <span aria-hidden="true" className="inline-flex size-4 items-center justify-center">
                        {p.icon}
                      </span>
                    ) : null}
                    {l.continueWith.replace("{provider}", p.label)}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground" role="separator">
                <span className="h-px flex-1 bg-border" />
                {l.orEmail}
                <span className="h-px flex-1 bg-border" />
              </div>
            </>
          ) : null}

          {isLogin ? (
            <LoginFormView l={l} forgotHref={forgotHref} onLogin={onLogin} onSuccess={() => onSuccess?.("login")} />
          ) : (
            <SignupFormView l={l} terms={terms ?? l.terms} onSignup={onSignup} onSuccess={() => onSuccess?.("signup")} />
          )}

          <p className="text-center text-sm text-muted-foreground">
            {isLogin ? l.noAccount : l.haveAccount}{" "}
            <button type="button" className={linkBtn} onClick={() => switchMode(isLogin ? "signup" : "login")}>
              {isLogin ? l.signup : l.login}
            </button>
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );

  if (variant === "split") {
    return (
      <div className={cn("grid min-h-dvh w-full text-foreground lg:grid-cols-2", className)} {...props}>
        <div className="flex items-center justify-center px-4 py-12 sm:px-8">{panel}</div>
        <div className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:flex lg:items-end lg:p-12">
          {visual ?? <DefaultVisual />}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex min-h-dvh w-full items-center justify-center bg-background px-4 py-12 text-foreground", className)} {...props}>
      <motion.div
        className="w-full max-w-sm rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8"
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? reduced : spring.gentle}
      >
        {panel}
      </motion.div>
    </div>
  );
}
