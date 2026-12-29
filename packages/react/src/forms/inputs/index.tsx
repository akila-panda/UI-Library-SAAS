"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";
import { Field, StatusIcon, fieldSkins, statusRing, useField, type FieldSkin, type FieldStatus, type UseFieldOptions } from "@/components/ui/field";

/* Shared shell: label, description, error, status and skin for every text-like input. */
interface ShellProps extends UseFieldOptions {
  label?: React.ReactNode;
  description?: React.ReactNode;
  hint?: React.ReactNode;
  skin?: FieldSkin;
  disabled?: boolean;
  readOnly?: boolean;
  /** External error (e.g. from the server); overrides built-in validation. */
  error?: string | null;
  className?: string;
  name?: string;
}

/* Listen for <Form>'s submit-time "field:validate" so every field reveals its errors on submit. */
function useSubmitReveal(ref: React.RefObject<HTMLElement | null>, validateNow: () => unknown) {
  const fn = React.useRef(validateNow);
  fn.current = validateNow;
  React.useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const h = () => void fn.current();
    form.addEventListener("field:validate", h);
    return () => form.removeEventListener("field:validate", h);
  }, [ref]);
}

/* ── TextField ────────────────────────────────────────────────────────────── */

export interface TextFieldProps extends ShellProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "prefix" | "size" | "required" | "className"> {
  /** Label floats into the border when focused or filled (replaces the label row). */
  floating?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  /** Show a clear button when there's a value. */
  clearable?: boolean;
  /** Character limit with an accessible counter (can be exceeded; announced near the limit). */
  maxChars?: number;
}

export function TextField({ label, description, hint, skin = "default", disabled, readOnly, error: external, className, floating, prefix, suffix, clearable, maxChars, value, defaultValue, onValueChange, validate, required, showValid, debounce, name, ...input }: TextFieldProps) {
  const f = useField({ value, defaultValue, onValueChange, validate: maxChars ? ([] as NonNullable<UseFieldOptions["validate"]>[]).concat(validate ?? [], (v: string) => ([...v].length > maxChars ? `Use ${maxChars} characters or fewer.` : null)).flat() : validate, required, showValid, debounce });
  const ref = React.useRef<HTMLInputElement>(null);
  useSubmitReveal(ref, f.validateNow);
  const error = external ?? f.error;
  // Read-only and disabled fields never show a "valid" tick: there was nothing to check.
  const status: FieldStatus = external ? "invalid" : (readOnly || disabled) && f.status === "valid" ? "idle" : f.status;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [focused, setFocused] = React.useState(false);
  const raised = focused || f.value.length > 0 || !!input.placeholder;
  const count = [...f.value].length; // emoji-safe

  return (
    <Field label={floating ? undefined : label} description={description} hint={hint} error={error} status={status} disabled={disabled} readOnly={readOnly} required={!!required} className={className}>
      {(c) => (
        <div className={cn("relative flex h-10 items-center gap-2 px-3 text-sm transition-[border-color,box-shadow,background-color] duration-(--duration-fast)", floating && "h-12", fieldSkins[skin], statusRing[status], readOnly && "bg-muted/40")}>
          {prefix && <span className="flex shrink-0 items-center text-muted-foreground [&>svg]:size-4">{prefix}</span>}
          <div className="relative flex h-full min-w-0 flex-1 items-center">
            {floating && label && (
              <motion.label
                htmlFor={c.id}
                className="pointer-events-none absolute start-0 origin-[0%_50%] text-muted-foreground rtl:origin-[100%_50%]"
                animate={raised ? { y: -11, scale: 0.78 } : { y: 0, scale: 1 }}
                transition={reduce ? { duration: 0 } : pace(spring.snappy, tempo)}
              >
                {label}
                {required && <span aria-hidden="true" className="text-destructive"> *</span>}
              </motion.label>
            )}
            <input
              ref={ref}
              {...c}
              {...input}
              name={name}
              required={!!required}
              value={f.value}
              onChange={(e) => f.setValue(e.target.value)}
              onFocus={(e) => (setFocused(true), input.onFocus?.(e))}
              onBlur={(e) => (setFocused(false), f.onBlur(), input.onBlur?.(e))}
              className={cn("h-full w-full min-w-0 bg-transparent outline-none placeholder:text-muted-foreground/70 disabled:cursor-not-allowed", floating && "pt-3.5")}
            />
          </div>
          {clearable && f.value && !readOnly && !disabled && (
            <button type="button" aria-label="Clear" onClick={() => (f.setValue(""), ref.current?.focus())} className="grid size-6 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          )}
          <StatusIcon status={status} />
          {suffix && <span className="flex shrink-0 items-center text-muted-foreground [&>svg]:size-4">{suffix}</span>}
          {maxChars && <CharCount count={count} max={maxChars} />}
        </div>
      )}
    </Field>
  );
}

/** Visible count + polite announcement only near/over the limit (not every keystroke). */
function CharCount({ count, max, className }: { count: number; max: number; className?: string }) {
  const near = count >= max * 0.9;
  const over = count > max;
  const [said, setSaid] = React.useState("");
  React.useEffect(() => {
    if (!near) return void setSaid("");
    const t = setTimeout(() => setSaid(over ? `${count - max} characters over the limit` : `${max - count} characters left`), 600);
    return () => clearTimeout(t);
  }, [count, max, near, over]);
  return (
    <>
      <span aria-hidden="true" className={cn("shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground transition-colors", near && "text-foreground", over && "text-destructive", className)}>
        {over ? `−${count - max}` : `${count}/${max}`}
      </span>
      <span aria-live="polite" className="sr-only">
        {said}
      </span>
    </>
  );
}

/* ── Textarea (autosize) ──────────────────────────────────────────────────── */

export interface TextareaProps extends ShellProps, Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange" | "required" | "className"> {
  /** Grow with content between these line counts. @default [3, 10] */
  rows?: number;
  maxRows?: number;
  maxChars?: number;
  /** Submit the closest form on ⌘/Ctrl+Enter (ignored while an IME is composing). */
  submitOnModEnter?: boolean;
}

export function Textarea({ label, description, hint, skin = "default", disabled, readOnly, error: external, className, rows = 3, maxRows = 10, maxChars, submitOnModEnter, value, defaultValue, onValueChange, validate, required, showValid = false, debounce, name, ...rest }: TextareaProps) {
  const f = useField({ value, defaultValue, onValueChange, validate: maxChars ? [...([] as NonNullable<UseFieldOptions["validate"]>[]).concat(validate ?? []).flat(), (v: string) => ([...v].length > maxChars ? `Use ${maxChars} characters or fewer.` : null)] : validate, required, showValid, debounce });
  const ref = React.useRef<HTMLTextAreaElement>(null);
  useSubmitReveal(ref, f.validateNow);
  const error = external ?? f.error;
  const status: FieldStatus = external ? "invalid" : f.status;

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (CSS.supports?.("field-sizing", "content")) return;
    const line = parseFloat(getComputedStyle(el).lineHeight) || 20;
    el.style.height = "auto";
    el.style.height = `${Math.min(Math.max(el.scrollHeight, line * rows + 16), line * maxRows + 16)}px`;
  }, [f.value, rows, maxRows]);

  return (
    <Field label={label} description={description} hint={hint} error={error} status={status} disabled={disabled} readOnly={readOnly} required={!!required} className={className}>
      {(c) => (
        <div className={cn("relative px-3 py-2 text-sm transition-[border-color,box-shadow] duration-(--duration-fast)", fieldSkins[skin], statusRing[status])}>
          <textarea
            ref={ref}
            {...c}
            {...rest}
            name={name}
            rows={rows}
            required={!!required}
            value={f.value}
            onChange={(e) => f.setValue(e.target.value)}
            onBlur={(e) => (f.onBlur(), rest.onBlur?.(e))}
            onKeyDown={(e) => {
              if (submitOnModEnter && e.key === "Enter" && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
              rest.onKeyDown?.(e);
            }}
            style={{ maxHeight: `calc(${maxRows} * 1.5em + 1rem)` }}
            className="block w-full resize-none bg-transparent leading-normal outline-none [field-sizing:content] placeholder:text-muted-foreground/70"
          />
          {maxChars && (
            <div className="flex justify-end">
              <CharCount count={[...f.value].length} max={maxChars} />
            </div>
          )}
        </div>
      )}
    </Field>
  );
}

/* ── PasswordField ────────────────────────────────────────────────────────── */

export interface PasswordRule {
  label: string;
  test: (v: string) => boolean;
}

export interface PasswordFieldProps extends Omit<TextFieldProps, "type" | "floating" | "suffix" | "clearable"> {
  /** "current-password" for sign-in, "new-password" for sign-up (enables meter + rules). @default "current-password" */
  mode?: "current-password" | "new-password";
  /** Requirements checklist shown under new passwords. Defaults to a length rule (NIST: length over character mixes). */
  rules?: PasswordRule[];
  /** Strength score 0–4 (plug in zxcvbn-ts); default is a light length/variety heuristic. */
  score?: (v: string) => number;
  /** Offer a "Generate" button for new passwords. */
  generate?: boolean;
}

const defaultScore = (v: string) => {
  if (!v) return 0;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(v)).length;
  const lenScore = v.length >= 16 ? 3 : v.length >= 12 ? 2 : v.length >= 8 ? 1 : 0;
  return Math.min(4, lenScore + (variety >= 3 ? 1 : 0));
};
const STRENGTH = ["Too weak", "Weak", "Fair", "Good", "Strong"];
const STRENGTH_COLOR = ["var(--destructive)", "var(--destructive)", "var(--chart-4)", "var(--chart-2)", "var(--chart-2)"];

function makePassword(len = 18) {
  const set = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789-_!@#";
  const buf = new Uint32Array(len);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => set[n % set.length]).join("");
}

export function PasswordField({ mode = "current-password", rules, score = defaultScore, generate, label = "Password", ...props }: PasswordFieldProps) {
  const [shown, setShown] = React.useState(false);
  const [caps, setCaps] = React.useState(false);
  const [inner, setInner] = React.useState(props.defaultValue ?? "");
  const value = props.value ?? inner;
  const setValue = (v: string) => (props.value === undefined && setInner(v), props.onValueChange?.(v));
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const isNew = mode === "new-password";
  const list = rules ?? (isNew ? [{ label: "At least 12 characters", test: (v: string) => v.length >= 12 }] : []);
  const s = isNew ? score(value) : 0;

  return (
    <div className="flex flex-col gap-2">
      <TextField
        {...props}
        label={label}
        value={value}
        onValueChange={setValue}
        type={shown ? "text" : "password"}
        autoComplete={mode}
        spellCheck={false}
        autoCapitalize="off"
        validate={isNew ? [...([] as NonNullable<UseFieldOptions["validate"]>[]).concat(props.validate ?? []).flat(), (v: string) => list.find((r) => !r.test(v)) ? `Password must meet: ${list.filter((r) => !r.test(v)).map((r) => r.label.toLowerCase()).join(", ")}.` : null] : props.validate}
        onKeyUp={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
        onKeyDown={(e) => setCaps(e.getModifierState?.("CapsLock") ?? false)}
        suffix={
          <span className="flex items-center gap-1">
            {generate && isNew && (
              <button type="button" onClick={() => (setValue(makePassword()), setShown(true))} className="rounded-md px-1.5 py-0.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
                Generate
              </button>
            )}
            <button type="button" aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown} onClick={() => setShown((v) => !v)} className="grid size-7 place-items-center rounded-md hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring">
              <EyeIcon open={shown} reduce={reduce} tempo={tempo} />
            </button>
          </span>
        }
      />
      <AnimatePresence initial={false}>
        {caps && (
          <motion.p key="caps" role="status" className="flex items-center gap-1.5 text-xs text-[var(--chart-4)]" initial={{ opacity: 0, y: reduce ? 0 : -3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M8 2 3 8h3v4h4V8h3z" strokeLinejoin="round" />
            </svg>
            Caps Lock is on
          </motion.p>
        )}
      </AnimatePresence>
      {isNew && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div className="grid flex-1 grid-cols-4 gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <span key={i} className="h-1 overflow-hidden rounded-full bg-muted">
                  <motion.span className="block h-full origin-left rounded-full rtl:origin-right" style={{ background: STRENGTH_COLOR[s] }} initial={false} animate={{ scaleX: s >= i ? 1 : 0 }} transition={reduce ? { duration: 0 } : pace({ ...spring.gentle, delay: (i - 1) * 0.04 }, tempo)} />
                </span>
              ))}
            </div>
            <span className="w-16 text-end text-xs text-muted-foreground" aria-live="polite">
              {value ? STRENGTH[s] : ""}
            </span>
          </div>
          {list.length > 0 && (
            <ul className="flex flex-col gap-1 text-xs" aria-label="Password requirements">
              {list.map((r) => {
                const ok = r.test(value);
                return (
                  <li key={r.label} className={cn("flex items-center gap-1.5 transition-colors", ok ? "text-foreground" : "text-muted-foreground")}>
                    <svg viewBox="0 0 16 16" className="size-3.5" aria-hidden="true">
                      <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeOpacity={ok ? 0 : 0.5} strokeWidth="1.2" />
                      <motion.circle cx="8" cy="8" r="7" fill="var(--chart-2)" initial={false} animate={{ scale: ok ? 1 : 0 }} transition={reduce ? { duration: 0 } : pace(spring.playful, tempo)} />
                      <motion.path d="m5 8.2 2 2 4-4.2" fill="none" stroke="var(--background)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" initial={false} animate={{ pathLength: ok ? 1 : 0 }} transition={pace({ duration: duration.base, delay: ok ? 0.08 : 0 }, tempo)} />
                    </svg>
                    {r.label}
                    <span className="sr-only">{ok ? ", met" : ", not met"}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** Eye whose lid closes (a path morph on the lid curve) instead of swapping icons. */
function EyeIcon({ open, reduce, tempo }: { open: boolean; reduce: boolean; tempo: number }) {
  const t = reduce ? { duration: 0 } : pace({ duration: duration.base, ease: ease.standard }, tempo);
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <motion.path initial={false} animate={{ d: open ? "M2 12s3.5-7 10-7 10 7 10 7" : "M2 12s3.5 3 10 3 10-3 10-3" }} transition={t} />
      <path d="M2 12s3.5 7 10 7 10-7 10-7" />
      <motion.circle cx="12" cy="12" r="3" initial={false} animate={{ scale: open ? 1 : 0, opacity: open ? 1 : 0 }} transition={t} />
      <motion.g initial={false} animate={{ opacity: open ? 0 : 1 }} transition={t}>
        <path d="M5 17.5 4 19M9.5 18.5 9 20.3M14.5 18.5 15 20.3M19 17.5l1 1.5" />
      </motion.g>
    </svg>
  );
}

/* ── OtpField ─────────────────────────────────────────────────────────────── */
/* One real, transparent input sits over animated slots, so paste, SMS autofill
   (autocomplete="one-time-code"), password managers and screen readers all see a normal field. */

export type OtpSkin = "boxes" | "underline" | "pill" | "split" | "terminal" | "hanko";

export interface OtpFieldProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  /** Called once all slots are filled. */
  onComplete?: (v: string) => void;
  /** Allowed characters. @default /^\d$/ */
  pattern?: RegExp;
  /** "numeric" | "text" mobile keyboard. @default "numeric" */
  inputMode?: "numeric" | "text";
  /** Split slots into groups, e.g. [3,3]. */
  groups?: number[];
  skin?: OtpSkin;
  /** Error message: slots shake and turn red. */
  error?: string | null;
  /** Verifying: slots shimmer and the field is read-only. */
  loading?: boolean;
  /** Success: a completion wave runs across the slots. */
  success?: boolean;
  disabled?: boolean;
  label?: string;
  description?: React.ReactNode;
  name?: string;
  autoFocus?: boolean;
  /** Show dots instead of characters. */
  mask?: boolean;
  className?: string;
}

const otpSlot: Record<OtpSkin, string> = {
  boxes: "rounded-lg border border-input bg-background",
  underline: "rounded-none border-0 border-b-2 border-input",
  pill: "rounded-full border border-input bg-muted/40",
  split: "rounded-md border border-input bg-background",
  terminal: "rounded-sm border border-[color-mix(in_oklch,var(--chart-2)_40%,transparent)] bg-black/60 font-mono text-[var(--chart-2)]",
  hanko: "rounded-[4px] border-2 border-foreground/70 bg-transparent font-serif",
};

export function OtpField({ length = 6, value, defaultValue = "", onValueChange, onComplete, pattern = /^\d$/, inputMode = "numeric", groups, skin = "boxes", error, loading, success, disabled, label = "Verification code", description, name, autoFocus, mask, className }: OtpFieldProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const v = (value ?? inner).slice(0, length);
  const ref = React.useRef<HTMLInputElement>(null);
  const [focused, setFocused] = React.useState(false);
  const [sel, setSel] = React.useState(0);
  const [pasted, setPasted] = React.useState(false);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const layoutId = React.useId();
  const cleaned = (s: string) => [...s].filter((ch) => pattern.test(ch)).join("").slice(0, length);

  const set = (next: string) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
    if (next.length === length && v.length !== length) onComplete?.(next);
  };
  const sync = () => setSel(Math.min(ref.current?.selectionStart ?? v.length, length - 1));
  const active = Math.min(sel, v.length, length - 1);
  const slices = groups ?? [length];
  // Start index of each group, computed up front (a render-time counter breaks when React re-runs the render prop).
  const starts = slices.map((_, gi) => slices.slice(0, gi).reduce((n, g) => n + g, 0));

  return (
    <Field label={label} description={description} error={error ?? null} status={error ? "invalid" : loading ? "validating" : success ? "valid" : "idle"} disabled={disabled} className={className}>
      {(c) => (
        <div className="relative w-fit" dir="ltr">
          <input
            ref={ref}
            {...c}
            name={name}
            value={v}
            autoFocus={autoFocus}
            disabled={disabled}
            readOnly={loading || success}
            inputMode={inputMode}
            autoComplete="one-time-code"
            maxLength={length}
            spellCheck={false}
            aria-label={`${label}, ${length} characters`}
            onChange={(e) => {
              const next = cleaned(e.target.value);
              set(next);
              requestAnimationFrame(sync);
            }}
            onPaste={() => {
              setPasted(true);
              setTimeout(() => setPasted(false), 600);
            }}
            onSelect={sync}
            onKeyUp={sync}
            onFocus={() => (setFocused(true), requestAnimationFrame(sync))}
            onBlur={() => setFocused(false)}
            // Leave room on the right so password-manager badges don't cover the last slot.
            className="absolute inset-0 z-10 w-[calc(100%+40px)] cursor-text bg-transparent text-transparent caret-transparent opacity-[0.01] outline-none selection:bg-transparent disabled:cursor-not-allowed"
          />
          <div className="flex items-center gap-2" aria-hidden="true">
            {slices.map((g, gi) => {
              const start = starts[gi]!;
              return (
                <React.Fragment key={gi}>
                  {gi > 0 && <span className="h-0.5 w-3 rounded-full bg-border" />}
                  <div className={cn("flex", skin === "split" ? "gap-0 [&>*:not(:first-child)]:-ms-px [&>*:first-child]:rounded-e-none [&>*:last-child]:rounded-s-none [&>*:not(:first-child):not(:last-child)]:rounded-none" : "gap-2")}>
                    {Array.from({ length: g }, (_, k) => {
                      const i = start + k;
                      const ch = v[i];
                      const isActive = focused && i === active && !loading && !success;
                      return (
                        <motion.div
                          key={i}
                          className={cn("relative grid size-11 place-items-center text-lg font-medium tabular-nums transition-colors duration-(--duration-fast)", otpSlot[skin], error && "!border-destructive text-destructive", success && "!border-[var(--chart-2)]")}
                          animate={success && !reduce ? { y: [0, -6, 0] } : { y: 0 }}
                          transition={success ? pace({ duration: duration.slow, delay: i * 0.05, ease: ease.emphasis }, tempo) : undefined}
                        >
                          {isActive && (
                            <motion.span layoutId={reduce ? undefined : layoutId} className={cn("absolute -inset-px rounded-[inherit] border-2 border-ring", skin === "underline" && "inset-x-0 top-auto bottom-[-2px] h-0.5 border-0 bg-ring")} transition={pace(spring.snappy, tempo)} />
                          )}
                          {loading && <span className="absolute inset-0 overflow-hidden rounded-[inherit]"><span className="absolute inset-y-0 w-1/2 -translate-x-full bg-gradient-to-r from-transparent via-foreground/10 to-transparent motion-safe:animate-[otp-shimmer_1.2s_linear_infinite]" style={{ animationDelay: `${i * 60}ms` }} /></span>}
                          <AnimatePresence initial={false}>
                            {ch ? (
                              <motion.span
                                key={ch + i}
                                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.6 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                                transition={pace({ ...spring.playful, delay: pasted ? i * stagger : 0 }, tempo)}
                              >
                                {mask ? "•" : ch}
                              </motion.span>
                            ) : (
                              isActive && <motion.span key="caret" className="h-5 w-px bg-foreground motion-safe:animate-[otp-caret_1s_steps(2)_infinite]" />
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                  </div>
                </React.Fragment>
              );
            })}
          </div>
          <style>{`@keyframes otp-caret{0%{opacity:1}50%{opacity:0}}@keyframes otp-shimmer{to{transform:translateX(300%)}}`}</style>
        </div>
      )}
    </Field>
  );
}
const stagger = 0.04;

/* ── TagsInput ────────────────────────────────────────────────────────────── */

export interface TagsInputProps {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (tags: string[]) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  placeholder?: string;
  /** Keys that commit a tag (besides Enter). @default [","] */
  delimiters?: string[];
  max?: number;
  /** Return an error to reject a tag (e.g. invalid email). */
  validateTag?: (tag: string, tags: string[]) => string | null;
  allowDuplicates?: boolean;
  skin?: FieldSkin;
  disabled?: boolean;
  name?: string;
  className?: string;
}

/** Chips with keyboard editing: Backspace once selects the last tag, twice removes it; ←/→ move between tags; Delete removes; double-click edits. Paste splits on delimiters. */
export function TagsInput({ value, defaultValue = [], onValueChange, label, description, placeholder = "Add…", delimiters = [","], max, validateTag, allowDuplicates, skin = "default", disabled, name, className }: TagsInputProps) {
  const [inner, setInner] = React.useState(defaultValue);
  const tags = value ?? inner;
  const [draft, setDraft] = React.useState("");
  const [picked, setPicked] = React.useState<number | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const tagRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();

  const commit = (next: string[]) => (value === undefined && setInner(next), onValueChange?.(next));
  const add = (raw: string) => {
    const parts = raw.split(new RegExp(`[${delimiters.map((d) => d.replace(/[\\^\]-]/g, "\\$&")).join("")}\\n]`)).map((s) => s.trim()).filter(Boolean);
    let next = [...tags];
    for (const t of parts) {
      if (max && next.length >= max) return setError(`Up to ${max} items.`), void commit(next);
      if (!allowDuplicates && next.some((x) => x.toLowerCase() === t.toLowerCase())) {
        setError(`"${t}" is already added.`);
        continue;
      }
      const msg = validateTag?.(t, next);
      if (msg) {
        setError(msg);
        continue;
      }
      next = [...next, t];
      setSaid(`${t} added.`);
      setError(null);
    }
    commit(next);
  };
  const remove = (i: number) => {
    const t = tags[i];
    commit(tags.filter((_, k) => k !== i));
    setSaid(`${t} removed.`);
    setPicked(null);
    inputRef.current?.focus();
  };

  return (
    <Field label={label} description={description} error={error} disabled={disabled} className={className}>
      {(c) => (
        <div className={cn("flex min-h-10 flex-wrap items-center gap-1.5 px-2 py-1.5 text-sm", fieldSkins[skin], error && statusRing.invalid)} onClick={() => inputRef.current?.focus()}>
          <AnimatePresence initial={false}>
            {tags.map((t, i) => (
              <motion.span
                key={t + i}
                ref={(el) => {
                  tagRefs.current[i] = el;
                }}
                layout={!reduce}
                tabIndex={-1}
                data-picked={picked === i || undefined}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" || e.key === "Delete") (e.preventDefault(), remove(i));
                  if (e.key === "ArrowLeft") (e.preventDefault(), i > 0 ? (setPicked(i - 1), tagRefs.current[i - 1]?.focus()) : null);
                  if (e.key === "ArrowRight") (e.preventDefault(), i < tags.length - 1 ? (setPicked(i + 1), tagRefs.current[i + 1]?.focus()) : (setPicked(null), inputRef.current?.focus()));
                }}
                onDoubleClick={() => {
                  setDraft(t);
                  commit(tags.filter((_, k) => k !== i));
                  inputRef.current?.focus();
                }}
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.7, transition: { duration: duration.fast } }}
                transition={pace(spring.snappy, tempo)}
                className="inline-flex h-7 items-center gap-1 rounded-md bg-muted ps-2 pe-1 text-xs font-medium outline-none data-[picked]:bg-primary data-[picked]:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t}
                <button type="button" tabIndex={-1} aria-label={`Remove ${t}`} onClick={(e) => (e.stopPropagation(), remove(i))} className="grid size-5 place-items-center rounded hover:bg-foreground/10">
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </motion.span>
            ))}
          </AnimatePresence>
          <input
            ref={inputRef}
            {...c}
            disabled={disabled}
            value={draft}
            placeholder={tags.length ? "" : placeholder}
            onChange={(e) => {
              setError(null);
              setPicked(null);
              setDraft(e.target.value);
            }}
            onPaste={(e) => {
              const text = e.clipboardData.getData("text");
              if (delimiters.some((d) => text.includes(d)) || text.includes("\n")) {
                e.preventDefault();
                add(text);
              }
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if ((e.key === "Enter" || delimiters.includes(e.key)) && draft.trim()) {
                e.preventDefault();
                add(draft);
                setDraft("");
              } else if (e.key === "Backspace" && !draft && tags.length) {
                e.preventDefault();
                if (picked === tags.length - 1) remove(tags.length - 1);
                else setPicked(tags.length - 1);
              } else if (e.key === "ArrowLeft" && !draft && tags.length) {
                setPicked(tags.length - 1);
                tagRefs.current[tags.length - 1]?.focus();
              }
            }}
            onBlur={() => {
              if (draft.trim()) (add(draft), setDraft(""));
            }}
            className="h-7 min-w-24 flex-1 bg-transparent outline-none placeholder:text-muted-foreground/70"
          />
          {name && tags.map((t, i) => <input key={i} type="hidden" name={name} value={t} />)}
          <span aria-live="polite" className="sr-only">
            {said}
          </span>
        </div>
      )}
    </Field>
  );
}
