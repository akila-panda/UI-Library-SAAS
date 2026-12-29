"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface ApiKey {
  id: string;
  name: string;
  /** Visible start of the key, e.g. "sk_live_". */
  prefix?: string;
  /** Last four characters of the key. */
  last4: string;
  createdAt: Date | string | number;
  lastUsedAt?: Date | string | number | null;
  /** Scope ids. Shown as their labels when `scopes` is given. */
  scopes?: string[];
}

export interface ApiScope {
  id: string;
  label: string;
  description?: string;
}

export interface ApiKeysLabels {
  create: string;
  newKey: string;
  name: string;
  namePlaceholder: string;
  permissions: string;
  submit: string;
  creating: string;
  cancel: string;
  nameRequired: string;
  scopeRequired: string;
  createError: string;
  secretTitle: string;
  secretNote: string;
  keyField: string;
  copy: string;
  copied: string;
  copyFailed: string;
  done: string;
  revoke: string;
  confirmRevoke: string;
  revoking: string;
  revokeError: string;
  revoked: string;
  colName: string;
  colKey: string;
  colCreated: string;
  colLastUsed: string;
  never: string;
  empty: string;
  limitReached: string;
}

const defaultLabels: ApiKeysLabels = {
  create: "Create key",
  newKey: "New API key",
  name: "Name",
  namePlaceholder: "e.g. Production server",
  permissions: "Permissions",
  submit: "Create key",
  creating: "Creating…",
  cancel: "Cancel",
  nameRequired: "Enter a name for this key.",
  scopeRequired: "Choose at least one permission.",
  createError: "Couldn't create the key. Try again.",
  secretTitle: "Copy your new key now",
  secretNote: "For your security, this is the only time the full key is shown.",
  keyField: "New API key",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Couldn't copy. Select the key and copy it yourself.",
  done: "I've saved it",
  revoke: "Revoke",
  confirmRevoke: "Confirm revoke",
  revoking: "Revoking…",
  revokeError: "Couldn't revoke the key. Try again.",
  revoked: "Key revoked",
  colName: "Name",
  colKey: "Key",
  colCreated: "Created",
  colLastUsed: "Last used",
  never: "Never",
  empty: "No API keys yet.",
  limitReached: "Key limit reached",
};

export interface SettingsApiKeysProps extends Omit<React.ComponentProps<"section">, "title" | "onChange"> {
  keys: ApiKey[];
  /** Create a key. Add the new key to `keys` yourself and return its id and secret. Hides the create button when omitted. */
  onCreate?: (input: { name: string; scopes: string[] }) => { id: string; key: string } | Promise<{ id: string; key: string }>;
  /** Revoke a key. Remove it from `keys` yourself. Hides the revoke buttons when omitted. */
  onRevoke?: (id: string) => void | Promise<void>;
  /** Permissions the user can pick when creating a key. */
  scopes?: ApiScope[];
  /** Disables creating more keys at this count. */
  maxKeys?: number;
  /** BCP 47 locale for dates. @default the user's locale */
  locale?: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<ApiKeysLabels>;
}

async function copyText(text: string, input: HTMLInputElement | null) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    input?.select();
    try {
      return document.execCommand("copy");
    } catch {
      return false;
    }
  }
}

const field =
  "h-10 w-full rounded-[calc(var(--radius)-2px)] border border-input bg-background px-3 text-base text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive";
const btn =
  "inline-flex h-9 items-center justify-center rounded-[calc(var(--radius)-2px)] px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-60";
const btnPrimary = cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90");
const btnOutline = cn(btn, "border border-border bg-background text-foreground hover:bg-accent");

export function SettingsApiKeys({
  keys,
  onCreate,
  onRevoke,
  scopes,
  maxKeys,
  locale,
  title,
  description,
  labels: labelsProp,
  className,
  ...props
}: SettingsApiKeysProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const uid = React.useId();
  const reducedMotion = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [picked, setPicked] = React.useState<string[]>([]);
  const [errors, setErrors] = React.useState<{ name?: string; scopes?: string; form?: string }>({});
  const [creating, setCreating] = React.useState(false);
  const [secret, setSecret] = React.useState<{ id: string; key: string } | null>(null);
  const [copied, setCopied] = React.useState<"yes" | "no" | null>(null);
  const [confirm, setConfirm] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState<string | null>(null);
  const [rowError, setRowError] = React.useState<string | null>(null);
  const [announce, setAnnounce] = React.useState("");

  const createRef = React.useRef<HTMLButtonElement>(null);
  const nameRef = React.useRef<HTMLInputElement>(null);
  const secretHeadRef = React.useRef<HTMLHeadingElement>(null);
  const secretInputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);
  const cancelRevokeRef = React.useRef<HTMLButtonElement>(null);

  const date = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
  const fmt = (v: Date | string | number) => date.format(new Date(v));
  const scopeLabel = (id: string) => scopes?.find((s) => s.id === id)?.label ?? id;
  const atLimit = maxKeys !== undefined && keys.length >= maxKeys;
  const headingId = `${uid}-title`;

  React.useEffect(() => {
    if (open) nameRef.current?.focus();
  }, [open]);
  React.useEffect(() => {
    if (secret) secretHeadRef.current?.focus();
  }, [secret]);
  React.useEffect(() => {
    if (confirm) cancelRevokeRef.current?.focus();
  }, [confirm]);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const closeForm = () => {
    setOpen(false);
    setName("");
    setPicked([]);
    setErrors({});
    requestAnimationFrame(() => createRef.current?.focus());
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!name.trim()) next.name = labels.nameRequired;
    if (scopes?.length && !picked.length) next.scopes = labels.scopeRequired;
    setErrors(next);
    if (next.name) return nameRef.current?.focus();
    if (next.scopes) return;
    setCreating(true);
    try {
      const made = await onCreate?.({ name: name.trim(), scopes: picked });
      if (made) setSecret(made);
      setOpen(false);
      setName("");
      setPicked([]);
    } catch {
      setErrors({ form: labels.createError });
    } finally {
      setCreating(false);
    }
  };

  const revoke = async (id: string) => {
    setPending(id);
    setRowError(null);
    try {
      await onRevoke?.(id);
      setConfirm(null);
      setAnnounce(labels.revoked);
      requestAnimationFrame(() => listRef.current?.focus());
    } catch {
      setRowError(id);
    } finally {
      setPending(null);
    }
  };

  const doCopy = async () => {
    if (!secret) return;
    const ok = await copyText(secret.key, secretInputRef.current);
    setCopied(ok ? "yes" : "no");
    setAnnounce(ok ? labels.copied : labels.copyFailed);
  };

  const enter = (i: number) =>
    reducedMotion ? { ...reducedTransition } : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base };
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal };
  const gridCols = "md:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_7rem_7rem_9rem]";

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-4xl px-6 py-12 text-foreground", className)}
      {...props}
    >
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4 text-start">
        <div className="min-w-0">
          {title && (
            <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
              {title}
            </h2>
          )}
          {description && <p className="mt-2 text-base text-muted-foreground">{description}</p>}
        </div>
        {onCreate && (
          <div className="flex flex-col items-end gap-1">
            <button
              ref={createRef}
              type="button"
              className={btnPrimary}
              disabled={open || atLimit}
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              {labels.create}
            </button>
            {atLimit && <span className="text-xs text-muted-foreground">{labels.limitReached}</span>}
          </div>
        )}
      </header>

      <AnimatePresence initial={false}>
        {open && (
          <motion.form
            key="form"
            noValidate
            onSubmit={submit}
            initial={hidden}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { ...reducedTransition } : spring.gentle}
            className="mb-6 flex flex-col gap-4 rounded-[var(--radius)] border border-border bg-card p-5 text-start text-card-foreground shadow-xs"
          >
            <h3 className="text-base font-semibold">{labels.newKey}</h3>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${uid}-name`} className="text-sm font-medium">
                {labels.name}
              </label>
              <input
                ref={nameRef}
                id={`${uid}-name`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                placeholder={labels.namePlaceholder}
                autoComplete="off"
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? `${uid}-name-err` : undefined}
                className={field}
              />
              {errors.name && (
                <p id={`${uid}-name-err`} role="alert" className="text-sm text-destructive">
                  {errors.name}
                </p>
              )}
            </div>
            {scopes && scopes.length > 0 && (
              <fieldset
                aria-describedby={errors.scopes ? `${uid}-scope-err` : undefined}
                className="flex flex-col gap-2"
              >
                <legend className="mb-1 text-sm font-medium">{labels.permissions}</legend>
                {scopes.map((s) => (
                  <label key={s.id} className="flex cursor-pointer items-start gap-3 text-sm">
                    <input
                      type="checkbox"
                      checked={picked.includes(s.id)}
                      onChange={(e) => setPicked((p) => (e.target.checked ? [...p, s.id] : p.filter((x) => x !== s.id)))}
                      className="mt-0.5 size-4 accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    />
                    <span>
                      <span className="font-medium">{s.label}</span>
                      {s.description && <span className="block text-muted-foreground">{s.description}</span>}
                    </span>
                  </label>
                ))}
                {errors.scopes && (
                  <p id={`${uid}-scope-err`} role="alert" className="text-sm text-destructive">
                    {errors.scopes}
                  </p>
                )}
              </fieldset>
            )}
            {errors.form && (
              <p role="alert" className="text-sm text-destructive">
                {errors.form}
              </p>
            )}
            <div className="flex gap-2">
              <button type="submit" className={btnPrimary} disabled={creating} aria-busy={creating}>
                {creating ? labels.creating : labels.submit}
              </button>
              <button type="button" className={btnOutline} onClick={closeForm} disabled={creating}>
                {labels.cancel}
              </button>
            </div>
          </motion.form>
        )}

        {secret && (
          <motion.div
            key="secret"
            initial={hidden}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { ...reducedTransition } : spring.gentle}
            className="mb-6 flex flex-col gap-3 rounded-[var(--radius)] border border-primary/40 bg-primary/5 p-5 text-start"
          >
            <div>
              <h3 ref={secretHeadRef} tabIndex={-1} className="text-base font-semibold outline-none">
                {labels.secretTitle}
              </h3>
              <p className="mt-0.5 text-sm text-muted-foreground">{labels.secretNote}</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                ref={secretInputRef}
                readOnly
                dir="ltr"
                value={secret.key}
                aria-label={labels.keyField}
                onFocus={(e) => e.currentTarget.select()}
                className={cn(field, "min-w-0 flex-1 font-mono text-sm")}
              />
              <button type="button" className={btnOutline} onClick={doCopy}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={copied === "yes" ? "yes" : "idle"}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={reducedMotion ? { ...reducedTransition } : spring.playful}
                    className="inline-flex items-center gap-1.5"
                  >
                    {copied === "yes" && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 text-primary">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    )}
                    {copied === "yes" ? labels.copied : labels.copy}
                  </motion.span>
                </AnimatePresence>
              </button>
            </div>
            {copied === "no" && (
              <p role="alert" className="text-sm text-destructive">
                {labels.copyFailed}
              </p>
            )}
            <div>
              <button
                type="button"
                className={btnPrimary}
                onClick={() => {
                  setSecret(null);
                  setCopied(null);
                  requestAnimationFrame(() => createRef.current?.focus());
                }}
              >
                {labels.done}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-xs">
        <div aria-hidden="true" className={cn("hidden gap-x-4 border-b border-border px-5 py-3 text-xs font-medium text-muted-foreground md:grid", gridCols)}>
          <span>{labels.colName}</span>
          <span>{labels.colKey}</span>
          <span>{labels.colCreated}</span>
          <span>{labels.colLastUsed}</span>
          <span />
        </div>
        {keys.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">{labels.empty}</p>
        ) : (
          <ul ref={listRef} tabIndex={-1} className="outline-none">
            <AnimatePresence mode="popLayout" initial>
              {keys.map((k, i) => {
                const busy = pending === k.id;
                const asking = confirm === k.id;
                return (
                  <motion.li
                    key={k.id}
                    layout={!reducedMotion}
                    initial={hidden}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={enter(i)}
                    className={cn(
                      "grid gap-x-4 gap-y-3 border-b border-border px-5 py-4 text-start last:border-b-0 md:items-center",
                      gridCols,
                      secret?.id === k.id && "bg-primary/5",
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{k.name}</p>
                      {k.scopes && k.scopes.length > 0 && (
                        <ul className="mt-1.5 flex flex-wrap gap-1">
                          {k.scopes.map((s) => (
                            <li key={s} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                              {scopeLabel(s)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground md:sr-only">{labels.colKey}</span>
                      <code dir="ltr" className="inline-block font-mono text-xs">
                        {k.prefix}••••{k.last4}
                      </code>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground md:sr-only">{labels.colCreated}</span>
                      <span className="text-sm">{fmt(k.createdAt)}</span>
                    </div>
                    <div>
                      <span className="block text-xs text-muted-foreground md:sr-only">{labels.colLastUsed}</span>
                      <span className="text-sm">{k.lastUsedAt ? fmt(k.lastUsedAt) : labels.never}</span>
                    </div>
                    {onRevoke && (
                      <div className="flex flex-wrap items-center gap-2 md:justify-end">
                        {asking ? (
                          <>
                            <button
                              type="button"
                              disabled={busy}
                              aria-busy={busy}
                              aria-label={busy ? undefined : `${labels.confirmRevoke}: ${k.name}`}
                              onClick={() => revoke(k.id)}
                              className={cn(btn, "border border-destructive bg-background text-destructive hover:bg-destructive/10")}
                            >
                              {busy ? labels.revoking : labels.confirmRevoke}
                            </button>
                            <button
                              ref={cancelRevokeRef}
                              type="button"
                              disabled={busy}
                              onClick={() => {
                                setConfirm(null);
                                setRowError(null);
                                requestAnimationFrame(() =>
                                  document.querySelector<HTMLButtonElement>(`[data-revoke="${CSS.escape(k.id)}"]`)?.focus(),
                                );
                              }}
                              className={btnOutline}
                            >
                              {labels.cancel}
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            data-revoke={k.id}
                            aria-label={`${labels.revoke}: ${k.name}`}
                            onClick={() => {
                              setConfirm(k.id);
                              setRowError(null);
                            }}
                            className={btnOutline}
                          >
                            {labels.revoke}
                          </button>
                        )}
                        {rowError === k.id && (
                          <p role="alert" className="basis-full text-sm text-destructive md:text-end">
                            {labels.revokeError}
                          </p>
                        )}
                      </div>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>
    </section>
  );
}
