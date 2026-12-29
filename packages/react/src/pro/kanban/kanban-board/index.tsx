"use client";

import * as React from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { spring } from "@/lib/motion";

export interface KanbanCard {
  id: string;
  title: string;
  description?: React.ReactNode;
  tags?: string[];
  /** Person's name. Initials are shown. */
  assignee?: string;
  /** A Date or ISO string is formatted with `locale`; any other text is shown as is. */
  due?: string | Date;
  priority?: "low" | "medium" | "high";
}

export interface KanbanColumn {
  id: string;
  title: string;
  /** Work-in-progress limit. Going over shows a warning but is allowed. */
  limit?: number;
  cards: KanbanCard[];
}

export interface KanbanLabels {
  board: string;
  hint: string;
  empty: string;
  addCard: string;
  cardTitle: string;
  add: string;
  cancel: string;
  overLimit: string;
  priority: Record<NonNullable<KanbanCard["priority"]>, string>;
  move: (title: string) => string;
  grabbed: (title: string, column: string, position: number, total: number) => string;
  moved: (title: string, column: string, position: number, total: number) => string;
  dropped: (title: string, column: string, position: number, total: number) => string;
  cancelled: (title: string) => string;
}

export interface KanbanBoardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title" | "defaultValue" | "onChange"> {
  /** Controlled columns. */
  columns?: KanbanColumn[];
  /** Initial columns when uncontrolled. */
  defaultColumns?: KanbanColumn[];
  /** Called with the new columns after a move or an added card. */
  onColumnsChange?: (columns: KanbanColumn[]) => void;
  /** Show "Add card" under each column. @default false */
  allowAdd?: boolean;
  /** Called after a card is added. */
  onAddCard?: (columnId: string, card: KanbanCard) => void;
  /** BCP 47 tag for dates. @default browser */
  locale?: string;
  labels?: Partial<KanbanLabels>;
}

const defaultLabels: KanbanLabels = {
  board: "Board",
  hint: "Press Space to pick up. Use the arrow keys to move. Press Space to drop or Escape to cancel.",
  empty: "No cards",
  addCard: "Add card",
  cardTitle: "Card title",
  add: "Add",
  cancel: "Cancel",
  overLimit: "Over the limit",
  priority: { low: "Low", medium: "Medium", high: "High" },
  move: (t) => `Move ${t} to column`,
  grabbed: (t, c, p, n) => `Picked up ${t}, ${c}, position ${p} of ${n}.`,
  moved: (t, c, p, n) => `${t} moved to ${c}, position ${p} of ${n}.`,
  dropped: (t, c, p, n) => `Dropped ${t} in ${c}, position ${p} of ${n}.`,
  cancelled: (t) => `Move cancelled. ${t} returned to its place.`,
};

const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function locate(cols: KanbanColumn[], id: string) {
  for (let c = 0; c < cols.length; c++) {
    const i = cols[c]!.cards.findIndex((x) => x.id === id);
    if (i >= 0) return { col: cols[c]!, c, i };
  }
  return null;
}

/** Moves a card to `index` of column `toCol` (index counts the column without the card). */
function moveCard(cols: KanbanColumn[], id: string, toCol: string, index: number): KanbanColumn[] {
  const at = locate(cols, id);
  if (!at) return cols;
  const card = at.col.cards[at.i]!;
  return cols.map((c) => {
    const rest = c.cards.filter((x) => x.id !== id);
    if (c.id !== toCol) return c.id === at.col.id ? { ...c, cards: rest } : c;
    const k = Math.max(0, Math.min(index, rest.length));
    return { ...c, cards: [...rest.slice(0, k), card, ...rest.slice(k)] };
  });
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");

/** Kanban board. Move cards by dragging, with the keyboard, or with each card's column menu. Moves animate and are announced. */
export function KanbanBoard({
  columns: controlled,
  defaultColumns = [],
  onColumnsChange,
  allowAdd = false,
  onAddCard,
  locale,
  labels: labelOverrides,
  className,
  ...props
}: KanbanBoardProps) {
  const uid = React.useId();
  const labels = { ...defaultLabels, ...labelOverrides, priority: { ...defaultLabels.priority, ...labelOverrides?.priority } };
  const reducedMotion = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const [inner, setInner] = React.useState(defaultColumns);
  const cols = controlled ?? inner;
  const commit = (next: KanbanColumn[]) => {
    if (!controlled) setInner(next);
    onColumnsChange?.(next);
  };

  const [dragId, setDragId] = React.useState<string | null>(null);
  const [over, setOver] = React.useState<{ col: string; index: number } | null>(null);
  const [grab, setGrab] = React.useState<{ id: string; col: string; index: number } | null>(null);
  const [note, setNote] = React.useState("");
  const [adding, setAdding] = React.useState<string | null>(null);
  const [draft, setDraft] = React.useState("");
  const refocus = React.useRef<{ id: string; sel: string } | null>(null);
  const seq = React.useRef(0);

  React.useEffect(() => {
    const r = refocus.current;
    if (!r) return;
    refocus.current = null;
    root.current?.querySelector<HTMLElement>(`[data-card-id="${CSS.escape(r.id)}"] ${r.sel}`.trim() || "")?.focus();
  });

  const say = (kind: "grabbed" | "moved" | "dropped", id: string, next: KanbanColumn[]) => {
    const at = locate(next, id);
    if (at) setNote(labels[kind](at.col.cards[at.i]!.title, at.col.title, at.i + 1, at.col.cards.length));
  };

  const onKey = (e: React.KeyboardEvent<HTMLElement>, card: KanbanCard) => {
    if (e.target !== e.currentTarget) return;
    const at = locate(cols, card.id);
    if (!at) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      if (!grab) {
        setGrab({ id: card.id, col: at.col.id, index: at.i });
        setNote(labels.grabbed(card.title, at.col.title, at.i + 1, at.col.cards.length));
      } else {
        say("dropped", card.id, cols);
        setGrab(null);
      }
      return;
    }
    if (!grab || grab.id !== card.id) return;
    if (e.key === "Escape") {
      e.preventDefault();
      refocus.current = { id: card.id, sel: "" };
      commit(moveCard(cols, card.id, grab.col, grab.index));
      setNote(labels.cancelled(card.title));
      setGrab(null);
      return;
    }
    const rtl = root.current ? getComputedStyle(root.current).direction === "rtl" : false;
    let to = at.c, index = at.i;
    if (e.key === "ArrowUp") index = Math.max(0, at.i - 1);
    else if (e.key === "ArrowDown") index = Math.min(at.col.cards.length - 1, at.i + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const step = (e.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1);
      to = Math.max(0, Math.min(cols.length - 1, at.c + step));
      index = Math.min(at.i, cols[to]!.cards.length - (to === at.c ? 1 : 0));
    } else return;
    e.preventDefault();
    if (to === at.c && index === at.i) return;
    const next = moveCard(cols, card.id, cols[to]!.id, index);
    refocus.current = { id: card.id, sel: "" };
    commit(next);
    say("moved", card.id, next);
  };

  const onSelect = (card: KanbanCard, toCol: string) => {
    const next = moveCard(cols, card.id, toCol, Infinity);
    refocus.current = { id: card.id, sel: "select" };
    commit(next);
    say("moved", card.id, next);
  };

  const dragOver = (e: React.DragEvent<HTMLUListElement>, colId: string) => {
    if (!dragId) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    const items = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-card-id]")].filter((el) => el.dataset.cardId !== dragId);
    let idx = items.findIndex((el) => {
      const r = el.getBoundingClientRect();
      return e.clientY < r.top + r.height / 2;
    });
    if (idx === -1) idx = items.length;
    setOver((p) => (p && p.col === colId && p.index === idx ? p : { col: colId, index: idx }));
  };
  const drop = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    if (dragId && over && over.col === colId) {
      const next = moveCard(cols, dragId, colId, over.index);
      commit(next);
      say("dropped", dragId, next);
    }
    setDragId(null);
    setOver(null);
  };

  const submitAdd = (e: React.FormEvent, colId: string) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    const card: KanbanCard = { id: `${uid}-new-${++seq.current}`, title: t };
    commit(cols.map((c) => (c.id === colId ? { ...c, cards: [...c.cards, card] } : c)));
    onAddCard?.(colId, card);
    setDraft("");
    setAdding(null);
    setNote(`${t} added.`);
  };

  const fmt = (d: string | Date) => {
    const ok = d instanceof Date || !Number.isNaN(Date.parse(d));
    return ok ? { text: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(d)), iso: new Date(d).toISOString() } : { text: d as string, iso: undefined };
  };

  return (
    <section aria-label={labels.board} className={cn("w-full", className)} {...props}>
      <p id={`${uid}-hint`} className="sr-only">{labels.hint}</p>
      <LayoutGroup id={uid}>
        <div ref={root} className="relative flex snap-x gap-4 overflow-x-auto px-6 pb-4">
          {cols.map((col) => {
            const n = col.cards.length;
            const bad = col.limit != null && n > col.limit;
            return (
              <section key={col.id} aria-labelledby={`${uid}-${col.id}`} className="flex w-72 shrink-0 snap-start flex-col gap-3 rounded-[var(--radius)] bg-muted/40 p-3">
                <h3 id={`${uid}-${col.id}`} className="flex items-center gap-2 px-1 text-sm font-semibold">
                  {col.title}
                  <span className={cn("ms-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums", bad ? "text-destructive" : "text-muted-foreground")}>
                    {col.limit != null ? `${n} / ${col.limit}` : n}
                    {bad && <span className="sr-only"> {labels.overLimit}</span>}
                  </span>
                </h3>
                <ul
                  className="flex min-h-16 flex-col gap-2"
                  onDragOver={(e) => dragOver(e, col.id)}
                  onDrop={(e) => drop(e, col.id)}
                  onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver((p) => (p?.col === col.id ? null : p));
                  }}
                >
                  {n === 0 && !(over?.col === col.id) && <li className="px-1 py-4 text-center text-sm text-muted-foreground">{labels.empty}</li>}
                  {col.cards.map((card, i) => {
                    const due = card.due ? fmt(card.due) : null;
                    const held = grab?.id === card.id;
                    return (
                      <React.Fragment key={card.id}>
                        {dragId && over?.col === col.id && over.index === i && card.id !== dragId && <li aria-hidden="true" className="h-0.5 rounded-full bg-primary" />}
                        <motion.li
                          layoutId={reducedMotion ? undefined : card.id}
                          layout={reducedMotion ? false : "position"}
                          transition={spring.snappy}
                        >
                          <article
                            data-card-id={card.id}
                            tabIndex={0}
                            draggable
                            aria-labelledby={`${uid}-${card.id}`}
                            aria-describedby={`${uid}-hint`}
                            aria-roledescription="sortable card"
                            onKeyDown={(e) => onKey(e, card)}
                            onBlur={(e) => {
                              if (held && e.target === e.currentTarget) setGrab(null);
                            }}
                            onDragStart={(e) => {
                              e.dataTransfer.setData("text/plain", card.id);
                              e.dataTransfer.effectAllowed = "move";
                              setDragId(card.id);
                            }}
                            onDragEnd={() => {
                              setDragId(null);
                              setOver(null);
                            }}
                            className={cn(
                              "flex cursor-grab flex-col gap-2 rounded-[var(--radius)] border border-border bg-card p-3 text-card-foreground shadow-sm shadow-foreground/5 active:cursor-grabbing",
                              dragId === card.id && "opacity-40",
                              held && "border-ring shadow-md ring-2 ring-ring",
                              focus,
                            )}
                          >
                            <h4 id={`${uid}-${card.id}`} className="text-sm font-medium text-balance">{card.title}</h4>
                            {card.description && <div className="text-xs text-muted-foreground text-pretty">{card.description}</div>}
                            {(card.tags?.length || card.priority) && (
                              <ul className="flex flex-wrap gap-1.5">
                                {card.priority && (
                                  <li className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{labels.priority[card.priority]}</li>
                                )}
                                {card.tags?.map((t) => (
                                  <li key={t} className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{t}</li>
                                ))}
                              </ul>
                            )}
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              {card.assignee && (
                                <span title={card.assignee} className="grid size-6 place-items-center rounded-full bg-muted text-[0.6875rem] font-medium text-foreground">
                                  <span aria-hidden="true">{initials(card.assignee)}</span>
                                  <span className="sr-only">{card.assignee}</span>
                                </span>
                              )}
                              {due && <time dateTime={due.iso}>{due.text}</time>}
                              <select
                                aria-label={labels.move(card.title)}
                                value={col.id}
                                onChange={(e) => onSelect(card, e.target.value)}
                                className={cn("ms-auto h-7 max-w-32 rounded-md border border-input bg-background px-1.5 text-xs text-foreground", focus)}
                              >
                                {cols.map((c) => (
                                  <option key={c.id} value={c.id}>{c.title}</option>
                                ))}
                              </select>
                            </div>
                          </article>
                        </motion.li>
                      </React.Fragment>
                    );
                  })}
                  {dragId && over?.col === col.id && over.index >= col.cards.filter((c) => c.id !== dragId).length && <li aria-hidden="true" className="h-0.5 rounded-full bg-primary" />}
                </ul>

                {allowAdd &&
                  (adding === col.id ? (
                    <form onSubmit={(e) => submitAdd(e, col.id)} className="flex flex-col gap-2">
                      <label htmlFor={`${uid}-add-${col.id}`} className="sr-only">{labels.cardTitle}</label>
                      <input
                        id={`${uid}-add-${col.id}`}
                        autoFocus
                        value={draft}
                        placeholder={labels.cardTitle}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Escape") {
                            setAdding(null);
                            setDraft("");
                          }
                        }}
                        className={cn("h-9 rounded-md border border-input bg-background px-2.5 text-sm placeholder:text-muted-foreground", focus)}
                      />
                      <div className="flex gap-2">
                        <button type="submit" className={cn("h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90", focus)}>{labels.add}</button>
                        <button type="button" onClick={() => { setAdding(null); setDraft(""); }} className={cn("h-8 rounded-md px-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground", focus)}>{labels.cancel}</button>
                      </div>
                    </form>
                  ) : (
                    <button type="button" onClick={() => setAdding(col.id)} className={cn("h-9 rounded-md px-2 text-start text-sm text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-muted hover:text-foreground", focus)}>
                      + {labels.addCard}
                    </button>
                  ))}
              </section>
            );
          })}
        </div>
      </LayoutGroup>
      <p role="status" className="sr-only">{note}</p>
    </section>
  );
}
