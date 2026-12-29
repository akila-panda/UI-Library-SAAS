"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export type NotificationType = "info" | "success" | "warning" | "error";

export interface NotificationAction { id: string; label: string }

export interface NotificationItem {
  id: string;
  title: string;
  body?: React.ReactNode;
  time: Date | string;
  /** @default false */
  read?: boolean;
  /** Picks the default icon and colour. @default "info" */
  type?: NotificationType;
  /** Replaces the default icon (avatar, logo…). */
  icon?: React.ReactNode;
  /** Buttons under the message, e.g. Accept / Decline. */
  actions?: NotificationAction[];
}

export interface NotificationCentreProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  notifications: NotificationItem[];
  /** `popover`: bell button + panel. `inline`: the panel only. @default "popover" */
  variant?: "popover" | "inline";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onMarkRead?: (id: string, read: boolean) => void;
  onMarkAllRead?: () => void;
  onDismiss?: (id: string) => void;
  onAction?: (notification: NotificationItem, actionId: string) => void;
  onNotificationClick?: (notification: NotificationItem) => void;
  /** @default "Notifications" */
  title?: string;
  locale?: string;
  /** Max height of the list in px. @default 420 */
  maxHeight?: number;
  emptyState?: React.ReactNode;
}

const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const iconBtn = cn("grid size-8 place-items-center rounded-md text-muted-foreground transition-colors duration-(--duration-instant) hover:bg-muted hover:text-foreground", ring);

const typeMeta: Record<NotificationType, { tone: string; path: string }> = {
  info: { tone: "bg-chart-2/15 text-foreground", path: "M8 7v4m0-6.5v.01M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12z" },
  success: { tone: "bg-primary/15 text-primary", path: "m5 8.5 2 2 4-4.5M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12z" },
  warning: { tone: "bg-chart-4/20 text-foreground", path: "M8 6v3m0 2.5v.01M2.5 13 8 3l5.5 10z" },
  error: { tone: "bg-destructive/15 text-destructive", path: "m5.5 5.5 5 5m0-5-5 5M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12z" },
};

function useRelative(locale?: string) {
  const rtf = React.useMemo(() => new Intl.RelativeTimeFormat(locale, { numeric: "auto" }), [locale]);
  return (d: Date) => {
    const s = Math.round((d.getTime() - Date.now()) / 1000);
    const a = Math.abs(s);
    if (a < 45) return rtf.format(0, "second");
    if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
    if (a < 86400) return rtf.format(Math.round(s / 3600), "hour");
    if (a < 86400 * 30) return rtf.format(Math.round(s / 86400), "day");
    return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(d);
  };
}

function Panel({
  items, setItems, onMarkRead, onMarkAllRead, onDismiss, onAction, onNotificationClick, title, locale, maxHeight, emptyState, say, className, fit,
}: {
  items: NotificationItem[]; setItems: React.Dispatch<React.SetStateAction<NotificationItem[]>>; title: string; locale?: string; maxHeight: number; emptyState?: React.ReactNode;
  say: (s: string) => void; className?: string; fit?: boolean;
} & Pick<NotificationCentreProps, "onMarkRead" | "onMarkAllRead" | "onDismiss" | "onAction" | "onNotificationClick">) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const rel = useRelative(locale);
  const listRef = React.useRef<HTMLUListElement>(null);
  const [tab, setTab] = React.useState<"all" | "unread">("all");

  const unread = items.filter((n) => !n.read).length;
  const shown = (tab === "unread" ? items.filter((n) => !n.read) : items).slice().sort((a, b) => +new Date(b.time) - +new Date(a.time));
  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  const groups = [
    { id: "today", label: "Today", rows: shown.filter((n) => +new Date(n.time) >= +startOfToday) },
    { id: "earlier", label: "Earlier", rows: shown.filter((n) => +new Date(n.time) < +startOfToday) },
  ].filter((g) => g.rows.length);

  const setRead = (n: NotificationItem, read: boolean) => {
    setItems((cur) => cur.map((x) => (x.id === n.id ? { ...x, read } : x)));
    onMarkRead?.(n.id, read);
    say(`${n.title} marked as ${read ? "read" : "unread"}`);
  };
  const dismiss = (n: NotificationItem) => {
    setItems((cur) => cur.filter((x) => x.id !== n.id));
    onDismiss?.(n.id);
    say(`${n.title} dismissed`);
  };
  const markAll = () => {
    setItems((cur) => cur.map((x) => ({ ...x, read: true })));
    onMarkAllRead?.();
    say("All notifications marked as read");
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const mains = [...(listRef.current?.querySelectorAll<HTMLElement>("[data-main]") ?? [])];
    const i = mains.indexOf(document.activeElement as HTMLElement);
    if (i === -1) return;
    e.preventDefault();
    mains[Math.max(0, Math.min(mains.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)))]?.focus();
  };

  const seg = (active: boolean) => cn("h-8 rounded-md px-3 text-sm font-medium transition-colors duration-(--duration-instant)", ring, active ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground");
  let row = 0;

  return (
    <section role="region" aria-label={title} className={cn("flex w-full flex-col overflow-hidden bg-card text-card-foreground", className)}>
      <header className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">{title}{unread > 0 && <span className="ms-2 rounded-full bg-primary px-1.5 py-0.5 text-xs font-medium tabular-nums text-primary-foreground">{unread}</span>}</h2>
        <button type="button" onClick={markAll} disabled={unread === 0} className={cn("rounded-md px-2 py-1 text-sm font-medium text-muted-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-50", ring)}>Mark all as read</button>
      </header>
      <div className="border-b border-border px-4 py-2">
        <div role="group" aria-label="Filter" className="inline-flex rounded-lg bg-muted p-0.5">
          <button type="button" aria-pressed={tab === "all"} onClick={() => setTab("all")} className={seg(tab === "all")}>All</button>
          <button type="button" aria-pressed={tab === "unread"} onClick={() => setTab("unread")} className={seg(tab === "unread")}>Unread</button>
        </div>
      </div>

      <div className="scroll-pt-8 overflow-y-auto" style={{ maxHeight: fit ? `min(${maxHeight}px, calc(var(--radix-popover-content-available-height, 100vh) - 7.5rem))` : maxHeight }} onKeyDown={onKey}>
        {groups.length === 0 ? (
          <div className="px-6 py-14 text-center text-sm text-muted-foreground">{emptyState ?? (tab === "unread" ? "You're all caught up." : "No notifications yet.")}</div>
        ) : (
          <LayoutGroup id={uid}>
            <ul ref={listRef} className="relative flex flex-col">
              <AnimatePresence initial mode="popLayout">
                {groups.flatMap((g) => [
                  <motion.li key={`h-${g.id}`} layout={reduce ? false : "position"} className="sticky top-0 z-10 bg-card/95 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-sm" role="presentation">{g.label}</motion.li>,
                  ...g.rows.map((n) => {
                    const i = row++;
                    const meta = typeMeta[n.type ?? "info"];
                    const t = rel(new Date(n.time));
                    return (
                      <motion.li key={n.id} layout={reduce ? false : "position"}
                        initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} animate={{ opacity: 1, y: 0 }}
                        exit={reduce ? { opacity: 0, transition: reducedTransition } : { opacity: 0, x: distance.reveal * 2, transition: { duration: duration.fast, ease: ease.exit } }}
                        transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                        className={cn("group relative flex gap-3 border-t border-border px-4 py-3 transition-colors duration-(--duration-base)", !n.read && "bg-primary/5")}>
                        <span className={cn("mt-0.5 grid size-8 shrink-0 place-items-center overflow-hidden rounded-full [&>svg]:size-4", !n.icon && meta.tone)} aria-hidden="true">
                          {n.icon ?? <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={meta.path} /></svg>}
                        </span>
                        <div className="min-w-0 flex-1">
                          <button type="button" data-main onClick={() => { if (!n.read) setRead(n, true); onNotificationClick?.(n); }}
                            className={cn("block w-full rounded text-start", ring)}>
                            <span className="flex items-start justify-between gap-2">
                              <span className={cn("text-sm", n.read ? "font-medium text-foreground" : "font-semibold")}>{!n.read && <span className="sr-only">Unread: </span>}{n.title}</span>
                            </span>
                            {n.body && <span className="mt-0.5 block text-sm text-muted-foreground">{n.body}</span>}
                            <span className="mt-1 block text-xs text-muted-foreground">{t}</span>
                          </button>
                          {n.actions && n.actions.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {n.actions.map((a, ai) => (
                                <button key={a.id} type="button" onClick={() => { onAction?.(n, a.id); if (!n.read) setRead(n, true); }}
                                  className={cn("h-8 rounded-lg px-3 text-sm font-medium", ring, ai === 0 ? "bg-primary text-primary-foreground hover:bg-primary/90" : "border border-border bg-background hover:bg-muted")}>{a.label}</button>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex shrink-0 flex-col items-center gap-1">
                          <AnimatePresence initial={false}>
                            {!n.read && <motion.span key="dot" aria-hidden="true" className="mt-1.5 size-2 rounded-full bg-primary" initial={reduce ? { opacity: 0 } : { scale: 0 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? { opacity: 0 } : { scale: 0, opacity: 0 }} transition={reduce ? reducedTransition : spring.snappy} />}
                          </AnimatePresence>
                          <div className="flex items-center opacity-100 transition-opacity duration-(--duration-fast) [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100">
                            <button type="button" className={iconBtn} aria-label={`Mark "${n.title}" as ${n.read ? "unread" : "read"}`} onClick={() => setRead(n, !n.read)}>
                              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{n.read ? <><circle cx="8" cy="8" r="2.5" /><path d="M8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" /></> : <path d="m3 8.5 3.2 3.2L13 4.5" />}</svg>
                            </button>
                            <button type="button" className={iconBtn} aria-label={`Dismiss "${n.title}"`} onClick={() => dismiss(n)}>
                              <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8" /></svg>
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    );
                  }),
                ])}
              </AnimatePresence>
            </ul>
          </LayoutGroup>
        )}
      </div>
    </section>
  );
}

export function NotificationCentre({
  notifications, variant = "popover", open: openProp, defaultOpen = false, onOpenChange, onMarkRead, onMarkAllRead, onDismiss, onAction, onNotificationClick,
  title = "Notifications", locale, maxHeight = 420, emptyState, className, ...props
}: NotificationCentreProps) {
  const reduce = useReducedMotion();
  const [items, setItems] = React.useState(notifications);
  React.useEffect(() => setItems(notifications), [notifications]);
  const [openInner, setOpenInner] = React.useState(defaultOpen);
  const open = openProp ?? openInner;
  const [msg, setMsg] = React.useState("");
  const unread = items.filter((n) => !n.read).length;
  const prev = React.useRef(unread);
  const [pop, setPop] = React.useState(0);
  React.useEffect(() => { if (unread !== prev.current) { prev.current = unread; setPop((p) => p + 1); } }, [unread]);

  const panel = (
    <Panel items={items} setItems={setItems} onMarkRead={onMarkRead} onMarkAllRead={onMarkAllRead} onDismiss={onDismiss} onAction={onAction} onNotificationClick={onNotificationClick}
      title={title} locale={locale} maxHeight={maxHeight} emptyState={emptyState} say={setMsg} fit={variant === "popover"} className={variant === "inline" ? "rounded-[var(--radius)] border border-border" : undefined} />
  );
  const live = <p className="sr-only" aria-live="polite">{msg}</p>;

  if (variant === "inline") return <div className={cn("w-full", className)} {...props}>{panel}{live}</div>;

  return (
    <div className={cn("inline-block", className)} {...props}>
      <PopoverPrimitive.Root open={open} onOpenChange={(o) => { setOpenInner(o); onOpenChange?.(o); }}>
        <PopoverPrimitive.Trigger asChild>
          <button type="button" aria-label={`${title}${unread ? `, ${unread} unread` : ""}`}
            className={cn("relative grid size-10 place-items-center rounded-full border border-border bg-background transition-colors duration-(--duration-instant) hover:bg-muted", ring)}>
            <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8a5 5 0 0 1 10 0c0 4.5 1.5 5.5 1.5 5.5h-13S5 12.5 5 8zM8.5 16.5a1.6 1.6 0 0 0 3 0" /></svg>
            <AnimatePresence>
              {unread > 0 && (
                <motion.span key={pop} aria-hidden="true" className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] font-semibold leading-5 tabular-nums text-primary-foreground ring-2 ring-background"
                  initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0, transition: { duration: duration.fast } }} transition={reduce ? reducedTransition : spring.playful}>
                  {unread > 9 ? "9+" : unread}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content align="end" sideOffset={8} collisionPadding={8}
            className={cn(
              "z-50 w-[calc(100vw-1rem)] max-w-md overflow-hidden rounded-[var(--radius)] border border-border bg-card shadow-lg shadow-foreground/10 focus-visible:outline-none",
              "origin-(--radix-popover-content-transform-origin) ease-(--ease-enter) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-(--duration-base) data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-(--duration-fast)",
              "motion-reduce:[--tw-enter-scale:1] motion-reduce:[--tw-exit-scale:1]",
            )}>
            {panel}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
      {live}
    </div>
  );
}
