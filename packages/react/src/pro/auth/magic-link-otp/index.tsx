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

function useDirection(): "ltr" | "rtl" {
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr");
  React.useEffect(() => {
    const sync = () => setDir(document.dir === "rtl" ? "rtl" : "ltr");
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, []);
  return dir;
}

/** Seconds left until a timestamp, ticking once a second only while above zero. */
function useCooldown() {
  const [until, setUntil] = React.useState(0);
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    const sync = () => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    sync();
    if (until <= Date.now()) return;
    const t = setInterval(() => {
      sync();
      if (Date.now() >= until) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [until]);
  return [left, (seconds: number) => setUntil(Date.now() + seconds * 1000)] as const;
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primaryButton = cn(
  "inline-flex h-10 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 disabled:opacity-60",
  focusRing,
);
const linkButton = cn(
  "rounded text-sm font-medium text-foreground underline underline-offset-4 transition-colors duration-(--duration-fast) hover:text-primary disabled:no-underline disabled:opacity-60",
  focusRing,
);

/* ───────────────────────── one-time-code input ───────────────────────── */

interface OtpInputProps {
  id: string;
  length: number;
  value: string;
  onChange: (value: string) => void;
  onComplete: (value: string) => void;
  label: string;
  describedBy?: string;
  invalid?: boolean;
  disabled?: boolean;
  animate: boolean;
}

/**
 * ONE real input (autofill, paste, screen readers and mobile keypads all work) with decorative slots drawn
 * underneath. Digits always read left to right.
 */
function OtpInput({ id, length, value, onChange, onComplete, label, describedBy, invalid, disabled, animate }: OtpInputProps) {
  const [focused, setFocused] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  // Focus on mount, and again after a verify attempt re-enables the field.
  React.useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);
  const active = Math.min(value.length, length - 1);
  const toEnd = (el: HTMLInputElement) => el.setSelectionRange(el.value.length, el.value.length);
  return (
    <div className="relative mx-auto w-fit" dir="ltr" data-slot="otp">
      <div aria-hidden="true" className="flex gap-2">
        {Array.from({ length }, (_, i) => {
          const char = value[i];
          return (
            <span
              key={i}
              data-slot="otp-slot"
              data-active={focused && i === active ? "true" : undefined}
              className={cn(
                "grid h-12 w-10 place-items-center rounded-lg border border-border bg-background text-xl font-semibold tabular-nums transition-colors duration-(--duration-fast) sm:w-11",
                focused && i === active && "border-ring outline-2 outline-ring",
                invalid && "border-destructive",
                disabled && "opacity-60",
              )}
            >
              <AnimatePresence initial={false}>
                {char ? (
                  <motion.span
                    key={char + i}
                    initial={animate ? { opacity: 0, y: distance.reveal / 2 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: duration.fast, ease: easeEnter }}
                  >
                    {char}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </span>
          );
        })}
      </div>
      <input
        id={id}
        ref={inputRef}
        value={value}
        disabled={disabled}
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="one-time-code"
        aria-label={label}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className="absolute inset-0 size-full cursor-text opacity-0"
        onFocus={(e) => {
          setFocused(true);
          toEnd(e.currentTarget);
        }}
        onBlur={() => setFocused(false)}
        onSelect={(e) => toEnd(e.currentTarget)}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, length);
          onChange(next);
          if (next.length === length && next !== value) onComplete(next);
        }}
      />
    </div>
  );
}

/* ───────────────────────── public types ───────────────────────── */

export interface MagicLinkLabels {
  emailTitle: string;
  emailSubtitle: string;
  email: string;
  emailPlaceholder: string;
  sendCode: string;
  sendLink: string;
  sending: string;
  emailRequired: string;
  emailInvalid: string;
  codeTitle: string;
  linkTitle: string;
  codeSubtitle: (email: string) => string;
  linkSubtitle: (email: string) => string;
  codeLabel: (length: number) => string;
  verify: string;
  verifying: string;
  resend: string;
  resendIn: (seconds: number) => string;
  resent: string;
  sent: (email: string) => string;
  changeEmail: string;
  doneTitle: string;
  doneBody: string;
  codeIncomplete: string;
  generic: string;
}

export const defaultMagicLinkLabels: MagicLinkLabels = {
  emailTitle: "Sign in with email",
  emailSubtitle: "No password needed. We'll send you a one-time sign-in.",
  email: "Email",
  emailPlaceholder: "you@company.com",
  sendCode: "Email me a code",
  sendLink: "Email me a link",
  sending: "Sending…",
  emailRequired: "Enter your email.",
  emailInvalid: "Enter a valid email address.",
  codeTitle: "Enter your code",
  linkTitle: "Check your email",
  codeSubtitle: (email) => `We sent a code to ${email}.`,
  linkSubtitle: (email) => `We sent a sign-in link to ${email}. Open it on this device to continue.`,
  codeLabel: (n) => `${n}-digit code`,
  verify: "Verify",
  verifying: "Verifying…",
  resend: "Resend",
  resendIn: (s) => `Resend in ${s}s`,
  resent: "A new message is on its way.",
  sent: (email) => `Message sent to ${email}.`,
  changeEmail: "Use a different email",
  doneTitle: "You're signed in",
  doneBody: "Redirecting you now.",
  codeIncomplete: "Enter the full code.",
  generic: "Something went wrong. Please try again.",
};

export interface MagicLinkOtpProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onError"> {
  /** `otp` asks for a typed code; `link` waits for the person to follow the emailed link. @default "otp" */
  mode?: "otp" | "link";
  /** Sends the code or link. Also used by Resend. Throw to show an error. */
  onSendCode: (email: string) => void | Promise<void>;
  /** OTP mode: check the code. Throw to show an error. */
  onVerify?: (code: string, email: string) => void | Promise<void>;
  /** Called after a successful verification. */
  onSuccess?: (email: string) => void;
  /** Number of digits in the code. @default 6 */
  length?: number;
  /** Verify as soon as the last digit is entered. @default true */
  autoSubmit?: boolean;
  /** Seconds before Resend is enabled. @default 30 */
  resendSeconds?: number;
  defaultEmail?: string;
  brand?: React.ReactNode;
  terms?: React.ReactNode;
  /** Replaces the default signed-in confirmation. */
  success?: React.ReactNode;
  labels?: Partial<MagicLinkLabels>;
}

type Step = "email" | "code" | "done";

const message = (e: unknown, fallback: string) => (e instanceof Error && e.message ? e.message : fallback);

/* ───────────────────────── component ───────────────────────── */

export function MagicLinkOtp({
  mode = "otp",
  onSendCode,
  onVerify,
  onSuccess,
  length = 6,
  autoSubmit = true,
  resendSeconds = 30,
  defaultEmail = "",
  brand,
  terms,
  success,
  labels: labelOverrides,
  className,
  ...props
}: MagicLinkOtpProps) {
  const labels = { ...defaultMagicLinkLabels, ...labelOverrides };
  const reduce = useReducedMotion();
  const dir = useDirection();
  const uid = React.useId();
  const [step, setStep] = React.useState<Step>("email");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState("");
  const [busy, setBusy] = React.useState<"send" | "verify" | "resend" | null>(null);
  const busyRef = React.useRef(false);
  const [cooldown, startCooldown] = useCooldown();
  const link = mode === "link";
  const focusHeading = React.useCallback((el: HTMLHeadingElement | null) => el?.focus(), []);

  const schema = React.useMemo(
    () => z.object({ email: z.string().min(1, labels.emailRequired).email(labels.emailInvalid) }),
    [labels.emailRequired, labels.emailInvalid],
  );
  type Values = z.infer<typeof schema>;
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: defaultEmail } });
  const emailError = form.formState.errors.email?.message;

  const send = async (to: string, kind: "send" | "resend") => {
    if (busyRef.current) return false;
    busyRef.current = true;
    setBusy(kind);
    setError(null);
    try {
      await onSendCode(to);
      startCooldown(resendSeconds);
      setCode("");
      setStatus(kind === "resend" ? labels.resent : labels.sent(to));
      return true;
    } catch (e) {
      setError(message(e, labels.generic));
      return false;
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  const submitEmail = form.handleSubmit(async ({ email: value }) => {
    if (await send(value, "send")) {
      setEmail(value);
      setStep("code");
    }
  });

  const verify = async (value: string) => {
    if (busyRef.current) return;
    if (value.length < length) {
      setError(labels.codeIncomplete);
      return;
    }
    busyRef.current = true;
    setBusy("verify");
    setError(null);
    try {
      await onVerify?.(value, email);
      setStep("done");
      onSuccess?.(email);
    } catch (e) {
      setError(message(e, labels.generic));
      setCode("");
    } finally {
      busyRef.current = false;
      setBusy(null);
    }
  };

  const back = () => {
    setStep("email");
    setCode("");
    setError(null);
    setStatus("");
  };

  // Steps move forward in reading direction; the direction mirrors in RTL.
  const shift = (dir === "rtl" ? -1 : 1) * distance.reveal;
  const transition = reduce ? fade : { duration: duration.base, ease: easeEnter };
  const errorId = `${uid}-error`;

  return (
    <div
      data-slot="magic-link-otp"
      className={cn("mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-12", className)}
      {...props}
    >
      {brand ? <div className="flex justify-center">{brand}</div> : null}
      <p role="status" className="sr-only">
        {status}
      </p>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          data-step={step}
          className="flex flex-col gap-6"
          initial={reduce ? { opacity: 0 } : { opacity: 0, x: shift }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -shift }}
          transition={transition}
        >
          {step === "email" ? (
            <>
              <header className="flex flex-col gap-1.5 text-center">
                <h1 className="text-2xl font-semibold tracking-tight text-balance">{labels.emailTitle}</h1>
                <p className="text-sm text-muted-foreground text-pretty">{labels.emailSubtitle}</p>
              </header>
              <form data-slot="magic-email-form" noValidate onSubmit={submitEmail} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`${uid}-email`} className="text-sm font-medium">
                    {labels.email}
                  </label>
                  <input
                    id={`${uid}-email`}
                    type="email"
                    autoComplete="email"
                    placeholder={labels.emailPlaceholder}
                    aria-invalid={emailError ? true : undefined}
                    aria-describedby={emailError || error ? errorId : undefined}
                    disabled={busy === "send"}
                    className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:border-destructive disabled:opacity-60"
                    {...form.register("email")}
                  />
                  <p id={errorId} role="alert" className="min-h-4 text-xs text-destructive">
                    {emailError ?? error}
                  </p>
                </div>
                <button type="submit" disabled={busy === "send"} className={primaryButton}>
                  {busy === "send" ? labels.sending : link ? labels.sendLink : labels.sendCode}
                </button>
              </form>
              {terms ? <p className="text-center text-xs text-muted-foreground text-pretty">{terms}</p> : null}
            </>
          ) : null}

          {step === "code" ? (
            <>
              <header className="flex flex-col gap-1.5 text-center">
                <h1
                  tabIndex={-1}
                  ref={link ? focusHeading : undefined}
                  className="text-2xl font-semibold tracking-tight text-balance outline-none"
                >
                  {link ? labels.linkTitle : labels.codeTitle}
                </h1>
                <p className="text-sm text-muted-foreground text-pretty">
                  {link ? labels.linkSubtitle(email) : labels.codeSubtitle(email)}
                </p>
              </header>

              {!link ? (
                <form
                  data-slot="magic-code-form"
                  noValidate
                  onSubmit={(e) => {
                    e.preventDefault();
                    void verify(code);
                  }}
                  className="flex flex-col gap-4"
                >
                  <OtpInput
                    id={`${uid}-code`}
                    length={length}
                    value={code}
                    onChange={(v) => {
                      setCode(v);
                      if (error) setError(null);
                    }}
                    onComplete={(v) => {
                      if (autoSubmit) void verify(v);
                    }}
                    label={labels.codeLabel(length)}
                    describedBy={error ? errorId : undefined}
                    invalid={!!error}
                    disabled={busy === "verify"}
                    animate={!reduce}
                  />
                  <p id={errorId} role="alert" className="min-h-4 text-center text-xs text-destructive">
                    {error}
                  </p>
                  <button type="submit" disabled={busy === "verify"} className={primaryButton}>
                    {busy === "verify" ? labels.verifying : labels.verify}
                  </button>
                </form>
              ) : error ? (
                <p id={errorId} role="alert" className="text-center text-xs text-destructive">
                  {error}
                </p>
              ) : null}

              <div className="flex flex-col items-center gap-2">
                <button
                  type="button"
                  data-slot="magic-resend"
                  disabled={cooldown > 0 || busy !== null}
                  onClick={() => void send(email, "resend")}
                  className={linkButton}
                >
                  {cooldown > 0 ? labels.resendIn(cooldown) : labels.resend}
                </button>
                <button type="button" onClick={back} className={linkButton}>
                  {labels.changeEmail}
                </button>
              </div>
            </>
          ) : null}

          {step === "done" ? (
            <div data-slot="magic-done" role="status" className="flex flex-col items-center gap-3 text-center">
              {success ?? (
                <>
                  <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-primary/10 text-primary">
                    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 12 5 5L20 7" />
                    </svg>
                  </span>
                  <h1 className="text-2xl font-semibold tracking-tight">{labels.doneTitle}</h1>
                  <p className="text-sm text-muted-foreground">{labels.doneBody}</p>
                </>
              )}
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default MagicLinkOtp;
