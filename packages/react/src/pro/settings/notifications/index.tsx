"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface NotificationChannel {
  id: string;
  label: string;
}

export interface NotificationItem {
  id: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  /** Channel ids this item supports. Omit for all channels. */
  channels?: string[];
}

export interface NotificationGroup {
  id: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  items: NotificationItem[];
}

/** itemId → channelId → on/off. Missing entries count as off. */
export type NotificationValue = Record<string, Record<string, boolean>>;

export interface NotificationLabels {
  pauseAll: string;
  pauseAllDescription: string;
  notAvailable: string;
  unsaved: string;
  save: string;
  saving: string;
  discard: string;
  saved: string;
  saveError: string;
}

const defaultLabels: NotificationLabels = {
  pauseAll: "Pause all notifications",
  pauseAllDescription: "Mute everything until you turn this off.",
  notAvailable: "Not available",
  unsaved: "You have unsaved changes",
  save: "Save changes",
  saving: "Saving…",
  discard: "Discard",
  saved: "Notification settings saved",
  saveError: "Couldn't save your changes. Try again.",
};

export interface SettingsNotificationsProps
  extends Omit<React.ComponentProps<"section">, "title" | "defaultValue" | "onChange"> {
  channels: NotificationChannel[];
  groups: NotificationGroup[];
  /** Current settings (controlled). With `onSave` this is the last saved state. */
  value?: NotificationValue;
  defaultValue?: NotificationValue;
  onValueChange?: (next: NotificationValue, change: { itemId: string; channelId: string; checked: boolean }) => void;
  /** Turns edits into a draft and shows a save bar. Throw or reject to show the error. */
  onSave?: (value: NotificationValue) => void | Promise<void>;
  /** Show the "pause all" switch. @default true */
  pausable?: boolean;
  paused?: boolean;
  defaultPaused?: boolean;
  onPausedChange?: (paused: boolean) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<NotificationLabels>;
}

function Switch({
  checked,
  onCheckedChange,
  disabled,
  labelledBy,
}: {
  checked: boolean;
  onCheckedChange: (next: boolean) => void;
  disabled?: boolean;
  labelledBy: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-(--duration-fast) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        checked ? "bg-primary" : "bg-muted-foreground/70",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute start-0.5 top-0.5 block size-5 rounded-full bg-background shadow-xs transition-transform duration-(--duration-fast) ease-(--ease-standard) motion-reduce:transition-none",
          checked && "translate-x-5 rtl:-translate-x-5",
        )}
      />
    </button>
  );
}

const same = (a: NotificationValue, b: NotificationValue) => JSON.stringify(a) === JSON.stringify(b);

export function SettingsNotifications({
  channels,
  groups,
  value,
  defaultValue,
  onValueChange,
  onSave,
  pausable = true,
  paused,
  defaultPaused = false,
  onPausedChange,
  title,
  description,
  labels: labelsProp,
  className,
  ...props
}: SettingsNotificationsProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const uid = React.useId();
  const reducedMotion = useReducedMotion();
  const [saved, setSaved] = React.useState<NotificationValue>(value ?? defaultValue ?? {});
  const [draft, setDraft] = React.useState<NotificationValue>(value ?? defaultValue ?? {});
  const [innerPaused, setInnerPaused] = React.useState(defaultPaused);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [announce, setAnnounce] = React.useState("");
  const isPaused = paused ?? innerPaused;
  const current = onSave ? draft : saved;
  const dirty = !!onSave && !same(saved, draft);

  React.useEffect(() => {
    if (value) {
      setSaved(value);
      setDraft(value);
    }
  }, [value]);

  const set = (itemId: string, channelId: string, checked: boolean) => {
    const base = onSave ? draft : saved;
    const next = { ...base, [itemId]: { ...base[itemId], [channelId]: checked } };
    if (onSave) setDraft(next);
    else if (value === undefined) setSaved(next);
    setError(false);
    onValueChange?.(next, { itemId, channelId, checked });
  };

  const setPaused = (next: boolean) => {
    if (paused === undefined) setInnerPaused(next);
    onPausedChange?.(next);
  };

  const save = async () => {
    setSaving(true);
    setError(false);
    try {
      await onSave?.(draft);
      setSaved(draft);
      setAnnounce(labels.saved);
    } catch {
      setError(true);
    } finally {
      setSaving(false);
    }
  };

  const reveal = (i: number) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: reducedMotion
      ? { ...reducedTransition }
      : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base },
  });

  const cols = "md:grid-cols-[minmax(0,1fr)_repeat(var(--cols),5.5rem)]";
  const colsStyle = { "--cols": channels.length } as React.CSSProperties;
  const headingId = `${uid}-title`;
  const pauseId = `${uid}-pause`;

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={cn("mx-auto w-full max-w-3xl px-6 py-12 text-foreground", className)}
      {...props}
    >
      {(title || description) && (
        <header className="mb-8 text-start">
          {title && (
            <h2 id={headingId} className="text-2xl font-semibold tracking-tight">
              {title}
            </h2>
          )}
          {description && <p className="mt-2 text-base text-muted-foreground">{description}</p>}
        </header>
      )}

      {pausable && (
        <motion.div
          {...reveal(0)}
          className="mb-6 flex items-center justify-between gap-4 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-xs"
        >
          <div className="min-w-0 text-start">
            <p id={pauseId} className="text-sm font-medium">
              {labels.pauseAll}
            </p>
            <p className="text-sm text-muted-foreground">{labels.pauseAllDescription}</p>
          </div>
          <Switch checked={isPaused} onCheckedChange={setPaused} labelledBy={pauseId} />
        </motion.div>
      )}

      <div className="flex flex-col gap-6">
        {groups.map((group, gi) => {
          const gid = `${uid}-g-${group.id}`;
          return (
            <motion.div
              key={group.id}
              {...reveal(gi + 1)}
              role="group"
              aria-labelledby={gid}
              style={colsStyle}
              className={cn(
                "rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-xs transition-opacity duration-(--duration-base)",
                isPaused && "opacity-60",
              )}
            >
              <div className={cn("grid gap-x-4 border-b border-border px-5 py-4 md:items-end", cols)}>
                <div className="text-start">
                  <h3 id={gid} className="text-base font-semibold">
                    {group.title}
                  </h3>
                  {group.description && <p className="mt-0.5 text-sm text-muted-foreground">{group.description}</p>}
                </div>
                {channels.map((c) => (
                  <span key={c.id} aria-hidden="true" className="hidden text-center text-xs font-medium text-muted-foreground md:block">
                    {c.label}
                  </span>
                ))}
              </div>
              <ul>
                {group.items.map((item) => {
                  const lid = `${uid}-${group.id}-${item.id}`;
                  return (
                    <li key={item.id} className={cn("grid gap-x-4 gap-y-3 border-b border-border px-5 py-4 last:border-b-0 md:items-center", cols)}>
                      <div className="min-w-0 text-start">
                        <p id={lid} className="text-sm font-medium">
                          {item.label}
                        </p>
                        {item.description && <p className="mt-0.5 text-sm text-muted-foreground">{item.description}</p>}
                      </div>
                      {channels.map((c) => {
                        const available = !item.channels || item.channels.includes(c.id);
                        const cid = `${lid}-${c.id}`;
                        if (!available) {
                          return (
                            <div key={c.id} className="hidden justify-center md:flex">
                              <span aria-hidden="true" className="text-muted-foreground">–</span>
                              <span className="sr-only">
                                {c.label}: {labels.notAvailable}
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div key={c.id} className="flex items-center justify-between gap-3 md:justify-center">
                            <span id={cid} className="text-sm text-muted-foreground md:sr-only">
                              {c.label}
                            </span>
                            <Switch
                              checked={!!current[item.id]?.[c.id]}
                              onCheckedChange={(next) => set(item.id, c.id, next)}
                              disabled={isPaused}
                              labelledBy={`${lid} ${cid}`}
                            />
                          </div>
                        );
                      })}
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          );
        })}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {announce}
      </div>

      <AnimatePresence>
        {dirty && (
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={reducedMotion ? { ...reducedTransition } : spring.snappy}
            className="sticky bottom-4 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-border bg-popover p-3 ps-5 text-popover-foreground shadow-lg"
          >
            <p className={cn("text-sm", error && "text-destructive")} role={error ? "alert" : undefined}>
              {error ? labels.saveError : labels.unsaved}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setDraft(saved);
                  setError(false);
                }}
                disabled={saving}
                className="h-9 rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              >
                {labels.discard}
              </button>
              <button
                type="button"
                onClick={save}
                disabled={saving}
                aria-busy={saving}
                className="h-9 rounded-[calc(var(--radius)-2px)] bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              >
                {saving ? labels.saving : labels.save}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
