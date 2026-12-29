"use client";

import * as React from "react";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";

/* ── Validation timing ────────────────────────────────────────────────────────
   "Reward early, punish late": an error appears only after the person leaves the field
   (or submits), but clears on the very keystroke that fixes it. Success can show early.
   Async validators run after a short pause in typing and report "validating". */

export type FieldStatus = "idle" | "validating" | "valid" | "invalid";
export type Validator = (value: string) => string | null | undefined | Promise<string | null | undefined>;

export interface UseFieldOptions {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Return an error message, or nothing when valid. May be async. */
  validate?: Validator | Validator[];
  required?: boolean | string;
  /** Show the valid check once the value passes. @default true */
  showValid?: boolean;
  /** Ms to wait after typing before async validation. @default 400 */
  debounce?: number;
}

export function useField({ value: controlled, defaultValue = "", onValueChange, validate, required, showValid = true, debounce = 400 }: UseFieldOptions) {
  const [inner, setInner] = React.useState(defaultValue);
  const value = controlled ?? inner;
  const [touched, setTouched] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [status, setStatus] = React.useState<FieldStatus>("idle");
  const run = React.useRef(0);
  // Once the person has left the field, later checks may show errors too.
  const touchedRef = React.useRef(false);

  const check = React.useCallback(
    async (v: string, onAsync: () => void): Promise<string | null> => {
      if (required && !v.trim()) return typeof required === "string" ? required : "This field is required.";
      for (const fn of ([] as Validator[]).concat(validate ?? [])) {
        const r = fn(v);
        // Detect async validators by their result (transpiled async functions don't keep their name).
        if (r && typeof (r as Promise<unknown>).then === "function") onAsync();
        const msg = await r;
        if (msg) return msg;
      }
      return null;
    },
    [required, validate],
  );

  const evaluate = React.useCallback(
    async (v: string, reveal: boolean) => {
      const id = ++run.current;
      const msg = await check(v, () => id === run.current && setStatus("validating"));
      if (id !== run.current) return msg;
      if (!msg) {
        setError(null);
        setStatus(showValid && v ? "valid" : "idle");
      } else if (reveal) {
        setError(msg);
        setStatus("invalid");
      } else {
        // Not yet allowed to punish: keep any existing error only if it still applies.
        setStatus((s) => (s === "invalid" ? "invalid" : "idle"));
      }
      return msg;
    },
    [check, showValid],
  );

  React.useEffect(() => {
    if (!touched && !value) return;
    const t = setTimeout(() => void evaluate(value, error !== null || touchedRef.current), debounce);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return {
    value,
    status,
    error,
    touched,
    setValue: (v: string) => {
      if (controlled === undefined) setInner(v);
      onValueChange?.(v);
    },
    onBlur: () => {
      touchedRef.current = true;
      setTouched(true);
      void evaluate(value, true);
    },
    /** Validate now and reveal errors (used on submit). Resolves to the error or null. */
    validateNow: () => {
      touchedRef.current = true;
      setTouched(true);
      return evaluate(value, true);
    },
    reset: () => {
      touchedRef.current = false;
      setTouched(false);
      setError(null);
      setStatus("idle");
    },
  };
}

/* ── Field context ────────────────────────────────────────────────────────── */

interface FieldCtx {
  id: string;
  descId: string;
  errId: string;
  status: FieldStatus;
  error: string | null;
  disabled?: boolean;
  readOnly?: boolean;
  shakeKey: number;
}
const FieldContext = React.createContext<FieldCtx | null>(null);
export const useFieldContext = () => React.useContext(FieldContext);

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string | null;
  status?: FieldStatus;
  disabled?: boolean;
  readOnly?: boolean;
  /** Visually hide the label (it stays the accessible name). */
  hideLabel?: boolean;
  /** Required marker after the label. */
  required?: boolean;
  /** Text after the label, e.g. "Optional". */
  hint?: React.ReactNode;
  /** Render-prop receives the ids and aria props to spread on the control. */
  children: (control: ControlProps) => React.ReactNode;
}

export interface ControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "aria-errormessage"?: string;
  "aria-busy"?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  "data-status": FieldStatus;
}

/** Label + control + description + animated error, all wired for assistive tech. Errors shake the control once and are announced. */
export function Field({ label, description, error = null, status = error ? "invalid" : "idle", disabled, readOnly, hideLabel, required, hint, className, children, ...props }: FieldProps) {
  const base = React.useId();
  const id = `${base}-c`;
  const descId = `${base}-d`;
  const errId = `${base}-e`;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const controls = useAnimationControls();
  const prevErr = React.useRef<string | null>(null);
  const [shakeKey, setShakeKey] = React.useState(0);
  React.useEffect(() => {
    if (error && error !== prevErr.current) {
      setShakeKey((k) => k + 1);
      if (!reduce) void controls.start({ x: [0, -5, 5, -3, 3, 0], transition: pace({ duration: duration.slow, ease: ease.standard }, tempo) });
    }
    prevErr.current = error;
  }, [error, reduce, controls, tempo]);
  const control: ControlProps = {
    id,
    "aria-describedby": [description ? descId : null, error ? errId : null].filter(Boolean).join(" ") || undefined,
    "aria-invalid": status === "invalid" || undefined,
    "aria-errormessage": error ? errId : undefined,
    "aria-busy": status === "validating" || undefined,
    disabled,
    readOnly,
    "data-status": status,
  };
  return (
    <FieldContext.Provider value={{ id, descId, errId, status, error, disabled, readOnly, shakeKey }}>
      <div className={cn("group/field flex flex-col gap-1.5", disabled && "opacity-60", className)} data-status={status} data-disabled={disabled || undefined} {...props}>
        {label && (
          <div className={cn("flex items-baseline justify-between gap-2", hideLabel && "sr-only")}>
            <label htmlFor={id} className="text-sm font-medium text-foreground">
              {label}
              {required && <span aria-hidden="true" className="ms-0.5 text-destructive">*</span>}
            </label>
            {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
          </div>
        )}
        <motion.div animate={controls}>{children(control)}</motion.div>
        {description && (
          <p id={descId} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              key="err"
              id={errId}
              role="alert"
              className="flex items-center gap-1.5 overflow-hidden text-xs text-destructive"
              initial={{ opacity: 0, height: 0, y: reduce ? 0 : -4 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              transition={pace({ duration: duration.base, ease: ease.standard }, tempo)}
            >
              <svg viewBox="0 0 16 16" className="size-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="8" cy="8" r="6.5" />
                <path d="M8 4.5v4M8 11h.01" strokeLinecap="round" />
              </svg>
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </FieldContext.Provider>
  );
}

/* ── Status adornment (spinner → drawn check / cross) ─────────────────────── */

export function StatusIcon({ status, className }: { status: FieldStatus; className?: string }) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  return (
    <span className={cn("grid size-4 place-items-center", className)} aria-hidden="true">
      <AnimatePresence mode="wait" initial={false}>
        {status === "validating" && (
          <motion.svg key="v" viewBox="0 0 16 16" className="size-4 text-muted-foreground motion-safe:animate-spin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeDasharray="28" strokeDashoffset="10" strokeLinecap="round" />
          </motion.svg>
        )}
        {status === "valid" && (
          <motion.svg key="ok" viewBox="0 0 16 16" className="size-4 text-[var(--chart-2)]" initial={{ opacity: 0, scale: reduce ? 1 : 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={pace({ duration: duration.base }, tempo)}>
            <motion.path d="m3.5 8.5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={pace({ duration: duration.slow, ease: ease.enter }, tempo)} />
          </motion.svg>
        )}
      </AnimatePresence>
    </span>
  );
}

/* ── Shared input surface ─────────────────────────────────────────────────── */

export type FieldSkin = "default" | "filled" | "underline" | "glass" | "brutal" | "editorial" | "terminal" | "soft";

export const fieldSkins: Record<FieldSkin, string> = {
  default: "rounded-lg border border-input bg-background shadow-xs focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25",
  filled: "rounded-lg border border-transparent bg-muted focus-within:bg-background focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/25",
  underline: "rounded-none border-0 border-b border-input bg-transparent px-0 focus-within:border-ring [box-shadow:inset_0_-1px_0_transparent] focus-within:[box-shadow:inset_0_-1px_0_var(--ring)]",
  glass: "rounded-xl border border-white/15 bg-background/40 backdrop-blur-xl shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] focus-within:border-ring/70 focus-within:ring-[3px] focus-within:ring-ring/20",
  brutal: "rounded-none border-2 border-foreground bg-background shadow-[3px_3px_0_var(--foreground)] focus-within:translate-x-[-1px] focus-within:translate-y-[-1px] focus-within:shadow-[5px_5px_0_var(--foreground)]",
  editorial: "rounded-none border-0 border-b-2 border-foreground/80 bg-transparent px-0 focus-within:border-ring",
  terminal: "rounded-md border border-[color-mix(in_oklch,var(--chart-2)_40%,transparent)] bg-black/60 font-mono text-[var(--chart-2)] focus-within:shadow-[0_0_0_1px_var(--chart-2),0_0_18px_-4px_var(--chart-2)]",
  soft: "rounded-2xl border-0 bg-muted shadow-[inset_2px_2px_5px_rgb(0_0_0/0.25),inset_-2px_-2px_5px_rgb(255_255_255/0.04)] focus-within:ring-2 focus-within:ring-ring/40",
};

export const statusRing: Record<FieldStatus, string> = {
  idle: "",
  validating: "",
  valid: "",
  invalid: "!border-destructive focus-within:!ring-destructive/25",
};

/* ── Form: error summary, focus-first-error, submit states, unsaved guard ─── */

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit" | "children"> {
  /** Return field errors keyed by field name (or nothing). Async allowed. */
  onSubmit: (data: FormData) => void | Record<string, string> | Promise<void | Record<string, string>>;
  /** Show a linked list of errors at the top after a failed submit. @default true */
  summary?: boolean;
  /** Warn before leaving the page with unsaved edits. @default false */
  guardUnsaved?: boolean;
  /** Persist drafts to localStorage under this key and restore them on load. */
  draftKey?: string;
  children: React.ReactNode | ((state: { submitting: boolean; dirty: boolean; errors: Record<string, string> }) => React.ReactNode);
}

/**
 * Native <form> that validates on submit, shows an error summary, moves focus to it (then each link
 * focuses its field), guards unsaved edits and optionally keeps drafts. Works with any inputs that have `name`.
 */
export function Form({ onSubmit, summary = true, guardUnsaved = false, draftKey, className, children, ...props }: FormProps) {
  const ref = React.useRef<HTMLFormElement>(null);
  const summaryRef = React.useRef<HTMLDivElement>(null);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  React.useEffect(() => {
    if (!draftKey || !ref.current) return;
    const saved = localStorage.getItem(draftKey);
    if (!saved) return;
    for (const [k, v] of Object.entries(JSON.parse(saved) as Record<string, string>)) {
      const el = ref.current.elements.namedItem(k) as HTMLInputElement | null;
      if (el && "value" in el && el.type !== "password" && el.type !== "file") el.value = v;
    }
  }, [draftKey]);

  React.useEffect(() => {
    if (!guardUnsaved || !dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [guardUnsaved, dirty]);

  const list = Object.entries(errors);
  return (
    <form
      ref={ref}
      noValidate
      className={cn("flex flex-col gap-5", className)}
      onInput={() => {
        setDirty(true);
        if (draftKey && ref.current) {
          const data: Record<string, string> = {};
          new FormData(ref.current).forEach((v, k) => {
            const el = ref.current?.elements.namedItem(k) as HTMLInputElement | null;
            if (typeof v === "string" && el?.type !== "password") data[k] = v;
          });
          localStorage.setItem(draftKey, JSON.stringify(data));
        }
      }}
      onSubmit={async (e) => {
        e.preventDefault();
        if (!ref.current || submitting) return;
        // Let fields reveal their own errors first (they listen for this event).
        ref.current.dispatchEvent(new CustomEvent("field:validate"));
        setSubmitting(true);
        try {
          const result = await onSubmit(new FormData(ref.current));
          const errs = result && typeof result === "object" ? result : {};
          setErrors(errs);
          if (Object.keys(errs).length) {
            requestAnimationFrame(() => summaryRef.current?.focus());
          } else {
            setDirty(false);
            if (draftKey) localStorage.removeItem(draftKey);
          }
        } finally {
          setSubmitting(false);
        }
      }}
      {...props}
    >
      {summary && list.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="alert" className="rounded-lg border border-destructive/40 bg-destructive/8 p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <p className="text-sm font-medium text-destructive">
            {list.length === 1 ? "There is a problem" : `There are ${list.length} problems`}
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {list.map(([name, msg]) => (
              <li key={name}>
                <a
                  href={`#${name}`}
                  className="text-destructive underline underline-offset-2"
                  onClick={(e) => {
                    e.preventDefault();
                    (ref.current?.elements.namedItem(name) as HTMLElement | null)?.focus();
                  }}
                >
                  {msg}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {typeof children === "function" ? children({ submitting, dirty, errors }) : children}
    </form>
  );
}

/* ── Optional feedback: haptics and sound ─────────────────────────────────── */

const FeedbackContext = React.createContext<{ haptics: boolean; sound: boolean }>({ haptics: false, sound: false });

/** Opt-in haptic (Vibration API, where supported) and soft sound cues for controls inside it. Off by default; never the only signal. */
export function FeedbackProvider({ haptics = false, sound = false, children }: { haptics?: boolean; sound?: boolean; children: React.ReactNode }) {
  return <FeedbackContext.Provider value={{ haptics, sound }}>{children}</FeedbackContext.Provider>;
}

let audio: AudioContext | null = null;
/** `tick()` for steps and toggles, `thud()` for limits/errors. No-ops unless enabled and motion is allowed. */
export function useFeedback() {
  const { haptics, sound } = React.useContext(FeedbackContext);
  const reduce = usePrefersReducedMotion();
  return React.useMemo(() => {
    const play = (freq: number, ms: number, gain: number) => {
      if (!sound || typeof window === "undefined") return;
      audio ??= new AudioContext();
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(gain, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + ms / 1000);
      o.connect(g).connect(audio.destination);
      o.start();
      o.stop(audio.currentTime + ms / 1000);
    };
    const buzz = (p: number | number[]) => haptics && !reduce && typeof navigator !== "undefined" && "vibrate" in navigator && navigator.vibrate(p);
    return {
      tick: () => (buzz(8), play(1800, 30, 0.03)),
      thud: () => (buzz([12, 30, 12]), play(220, 90, 0.05)),
    };
  }, [haptics, sound, reduce]);
}
