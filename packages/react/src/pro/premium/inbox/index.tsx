"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export type InboxFolderId = "inbox" | "starred" | "archive" | "trash";

export interface InboxMessage {
  id: string;
  from: { name: string; email: string };
  subject: string;
  preview: string;
  body: React.ReactNode;
  date: Date | string | number;
  read?: boolean;
  starred?: boolean;
  folder: "inbox" | "archive" | "trash";
  labels?: string[];
}

export type InboxChange =
  | { type: "read" | "unread" | "star" | "unstar" | "archive" | "trash" | "restore"; id: string };

export interface InboxLabels {
  folders: string;
  inbox: string;
  starred: string;
  archive: string;
  trash: string;
  search: string;
  /** `{count}` is the number of messages. */
  results: string;
  empty: string;
  noMatch: string;
  selectPrompt: string;
  messages: string;
  message: string;
  back: string;
  from: string;
  star: string;
  unstar: string;
  archiveAction: string;
  trashAction: string;
  restore: string;
  markUnread: string;
  unreadTag: string;
  archived: string;
  trashed: string;
  restored: string;
  markedUnread: string;
}

const defaultLabels: InboxLabels = {
  folders: "Folders",
  inbox: "Inbox",
  starred: "Starred",
  archive: "Archive",
  trash: "Trash",
  search: "Search mail",
  results: "{count} messages",
  empty: "Nothing here",
  noMatch: "No messages match your search",
  selectPrompt: "Select a message to read it",
  messages: "Messages",
  message: "Message",
  back: "Back to list",
  from: "From",
  star: "Star",
  unstar: "Remove star",
  archiveAction: "Archive",
  trashAction: "Delete",
  restore: "Move to inbox",
  markUnread: "Mark as unread",
  unreadTag: "Unread",
  archived: "Message archived",
  trashed: "Message moved to trash",
  restored: "Message moved to inbox",
  markedUnread: "Marked as unread",
};

export interface InboxProps extends Omit<React.ComponentProps<"div">, "defaultValue"> {
  messages?: InboxMessage[];
  defaultMessages?: InboxMessage[];
  onMessagesChange?: (messages: InboxMessage[], change: InboxChange) => void;
  selectedId?: string | null;
  defaultSelectedId?: string | null;
  onSelectedChange?: (id: string | null) => void;
  defaultFolder?: InboxFolderId;
  locale?: string;
  labels?: Partial<InboxLabels>;
}

const FOLDERS: InboxFolderId[] = ["inbox", "starred", "archive", "trash"];

const inFolder = (m: InboxMessage, f: InboxFolderId) =>
  f === "starred" ? !!m.starred && m.folder !== "trash" : m.folder === f;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-4 shrink-0">
      <path d={d} />
    </svg>
  );
}

const iconBtn =
  "inline-flex h-9 items-center gap-2 rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Inbox({
  messages: messagesProp,
  defaultMessages = [],
  onMessagesChange,
  selectedId: selectedProp,
  defaultSelectedId = null,
  onSelectedChange,
  defaultFolder = "inbox",
  locale,
  labels: labelsProp,
  className,
  ...props
}: InboxProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const [inner, setInner] = React.useState(defaultMessages);
  const messages = messagesProp ?? inner;
  const [innerSel, setInnerSel] = React.useState<string | null>(defaultSelectedId);
  const selectedId = selectedProp === undefined ? innerSel : selectedProp;
  const [folder, setFolder] = React.useState<InboxFolderId>(defaultFolder);
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(defaultSelectedId !== null);
  const [status, setStatus] = React.useState("");
  const listRef = React.useRef<HTMLUListElement>(null);
  const paneRef = React.useRef<HTMLElement>(null);
  const listFocusId = React.useRef<string | null>(null);

  const fmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);
  const fmtLong = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeStyle: "short", timeZone: "UTC" }), [locale]);

  const apply = (change: InboxChange) => {
    const next = messages.map((m) => {
      if (m.id !== change.id) return m;
      switch (change.type) {
        case "read": return { ...m, read: true };
        case "unread": return { ...m, read: false };
        case "star": return { ...m, starred: true };
        case "unstar": return { ...m, starred: false };
        case "archive": return { ...m, folder: "archive" as const };
        case "trash": return { ...m, folder: "trash" as const };
        case "restore": return { ...m, folder: "inbox" as const };
      }
    });
    if (messagesProp === undefined) setInner(next);
    onMessagesChange?.(next, change);
  };

  const select = (id: string | null) => {
    if (selectedProp === undefined) setInnerSel(id);
    onSelectedChange?.(id);
  };

  const counts = React.useMemo(() => {
    const c = {} as Record<InboxFolderId, number>;
    FOLDERS.forEach((f) => (c[f] = messages.filter((m) => inFolder(m, f) && !m.read).length));
    return c;
  }, [messages]);

  const q = query.trim().toLocaleLowerCase(locale);
  const visible = messages.filter(
    (m) => inFolder(m, folder) && (!q || `${m.from.name} ${m.subject} ${m.preview}`.toLocaleLowerCase(locale).includes(q)),
  );
  const current = messages.find((m) => m.id === selectedId) ?? null;
  const showing = current;

  const openMessage = (m: InboxMessage) => {
    select(m.id);
    setOpen(true);
    if (!m.read) apply({ type: "read", id: m.id });
    requestAnimationFrame(() => {
      if (window.matchMedia("(max-width: 767px)").matches) paneRef.current?.focus();
    });
  };

  const closeToList = () => {
    setOpen(false);
    const id = selectedId;
    requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLButtonElement>(`[data-row="${CSS.escape(id ?? "")}"]`)?.focus();
    });
  };

  const act = (type: "archive" | "trash" | "restore", msg: string) => {
    if (!current) return;
    const idx = visible.findIndex((m) => m.id === current.id);
    const nextRow = visible[idx + 1] ?? visible[idx - 1];
    apply({ type, id: current.id });
    setStatus(msg);
    select(null);
    setOpen(false);
    listFocusId.current = nextRow?.id ?? null;
    requestAnimationFrame(() => {
      const id = listFocusId.current;
      (id ? listRef.current?.querySelector<HTMLButtonElement>(`[data-row="${CSS.escape(id)}"]`) : null)?.focus();
    });
  };

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp" && e.key !== "Home" && e.key !== "End") return;
    const rows = [...(listRef.current?.querySelectorAll<HTMLButtonElement>("[data-row]") ?? [])];
    const i = rows.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    const n = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, i + (e.key === "ArrowDown" ? 1 : -1)));
    rows[n]?.focus();
  };

  const rowTransition = reducedMotion ? { ...reducedTransition } : { ...spring.snappy };
  const folderLabel = (f: InboxFolderId) => labels[f];
  const tabStop = visible.find((m) => m.id === selectedId)?.id ?? visible[0]?.id;

  return (
    <div
      className={cn(
        "grid min-h-[28rem] w-full overflow-hidden rounded-[var(--radius)] border border-border bg-background text-start text-foreground md:grid-cols-[11rem_minmax(0,17rem)_minmax(0,1fr)] lg:grid-cols-[13rem_minmax(0,22rem)_minmax(0,1fr)]",
        className,
      )}
      {...props}
    >
      <nav aria-label={labels.folders} className="flex gap-1 overflow-x-auto border-b border-border p-2 md:flex-col md:border-b-0 md:border-e md:p-3">
        {FOLDERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-current={folder === f ? "true" : undefined}
            onClick={() => {
              setFolder(f);
              setOpen(false);
              select(null);
            }}
            className={cn(
              "flex shrink-0 items-center justify-between gap-3 rounded-[calc(var(--radius)-2px)] px-3 py-2 text-sm transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              folder === f ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            <span>{folderLabel(f)}</span>
            {counts[f] > 0 && f !== "trash" && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground" aria-label={`${counts[f]} ${labels.unreadTag.toLocaleLowerCase(locale)}`}>
                {counts[f]}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className={cn("min-w-0 flex-col border-border md:border-e", open ? "hidden md:flex" : "flex")}>
        <div className="border-b border-border p-3">
          <label htmlFor={`${uid}-q`} className="sr-only">{labels.search}</label>
          <input
            id={`${uid}-q`}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={labels.search}
            className="h-9 w-full rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          />
          <p role="status" aria-live="polite" className="sr-only">
            {status || labels.results.replace("{count}", String(visible.length))}
          </p>
        </div>
        {visible.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted-foreground">{q ? labels.noMatch : labels.empty}</p>
        ) : (
          <ul ref={listRef} aria-label={labels.messages} onKeyDown={onListKey} className="min-h-0 flex-1 overflow-y-auto">
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((m) => (
                <motion.li
                  key={m.id}
                  layout={reducedMotion ? false : "position"}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={rowTransition}
                  className={cn("relative flex items-stretch border-b border-border", selectedId === m.id && "bg-accent/60")}
                >
                  <button
                    type="button"
                    data-row={m.id}
                    tabIndex={tabStop === m.id ? 0 : -1}
                    aria-current={selectedId === m.id ? "true" : undefined}
                    onClick={() => openMessage(m)}
                    className="flex min-w-0 flex-1 flex-col gap-0.5 px-4 py-3 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className={cn("truncate text-sm", m.read ? "text-muted-foreground" : "font-semibold text-foreground")}>
                        {!m.read && <span className="sr-only">{labels.unreadTag}: </span>}
                        {m.from.name}
                      </span>
                      <time dateTime={new Date(m.date).toISOString()} className="shrink-0 text-xs text-muted-foreground">
                        {fmt.format(new Date(m.date))}
                      </time>
                    </span>
                    <span className={cn("truncate text-sm", m.read ? "text-muted-foreground" : "font-medium")}>{m.subject}</span>
                    <span className="line-clamp-1 text-xs text-muted-foreground">{m.preview}</span>
                  </button>
                  {!m.read && <span aria-hidden="true" className="absolute inset-y-0 start-0 w-0.5 bg-primary" />}
                  <button
                    type="button"
                    aria-pressed={!!m.starred}
                    aria-label={m.starred ? labels.unstar : labels.star}
                    onClick={() => apply({ type: m.starred ? "unstar" : "star", id: m.id })}
                    className="grid w-10 shrink-0 place-items-center text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    <svg viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className={cn("size-4", m.starred ? "fill-primary stroke-primary" : "fill-none stroke-current")}>
                      <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />
                    </svg>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <section
        ref={paneRef}
        tabIndex={-1}
        aria-label={labels.message}
        className={cn("min-w-0 flex-col outline-none", open ? "flex" : "hidden", "md:flex")}
      >
        <AnimatePresence mode="wait" initial={false}>
          {showing ? (
            <motion.article
              key={showing.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={reducedMotion ? { ...reducedTransition } : { duration: duration.fast, ease: ease.enter }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
                <button type="button" onClick={closeToList} className={cn(iconBtn, "md:hidden")}>
                  <Icon d="m15 18-6-6 6-6" />
                  {labels.back}
                </button>
                {showing.folder === "inbox" && (
                  <button type="button" onClick={() => act("archive", labels.archived)} className={iconBtn}>
                    <Icon d="M3 7h18v4H3zM5 11v8h14v-8M10 15h4" />
                    {labels.archiveAction}
                  </button>
                )}
                {showing.folder === "trash" || showing.folder === "archive" ? (
                  <button type="button" onClick={() => act("restore", labels.restored)} className={iconBtn}>
                    <Icon d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />
                    {labels.restore}
                  </button>
                ) : null}
                {showing.folder !== "trash" && (
                  <button type="button" onClick={() => act("trash", labels.trashed)} className={iconBtn}>
                    <Icon d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                    {labels.trashAction}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    apply({ type: "unread", id: showing.id });
                    setStatus(labels.markedUnread);
                  }}
                  className={iconBtn}
                >
                  <Icon d="M4 6h16v12H4zM4 7l8 6 8-6" />
                  {labels.markUnread}
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-6">
                <h2 className="text-balance text-xl font-semibold tracking-tight">{showing.subject}</h2>
                {showing.labels && showing.labels.length > 0 && (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {showing.labels.map((l) => (
                      <li key={l} className="rounded-full border border-border bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{l}</li>
                    ))}
                  </ul>
                )}
                <p className="mt-4 text-sm">
                  <span className="text-muted-foreground">{labels.from}: </span>
                  <span className="font-medium">{showing.from.name}</span>{" "}
                  <span className="text-muted-foreground">&lt;{showing.from.email}&gt;</span>
                </p>
                <time dateTime={new Date(showing.date).toISOString()} className="text-xs text-muted-foreground">
                  {fmtLong.format(new Date(showing.date))}
                </time>
                <div className="mt-6 space-y-4 text-sm leading-6 text-foreground/90">{showing.body}</div>
              </div>
            </motion.article>
          ) : (
            <motion.p
              key="none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={reducedMotion ? { ...reducedTransition } : { duration: duration.fast, ease: ease.enter }}
              className="m-auto p-8 text-sm text-muted-foreground"
            >
              {labels.selectPrompt}
            </motion.p>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
}
