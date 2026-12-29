"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── public types ───────────────────────── */

export interface Command {
  id: string;
  label: string;
  description?: string;
  group?: string;
  keywords?: string[];
  /** Display hint only, e.g. ["G", "S"]. The palette does not register these keys. */
  shortcut?: string[];
  icon?: React.ReactNode;
  href?: string;
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandPaletteLabels {
  title: string;
  placeholder: string;
  empty: (query: string) => string;
  results: (n: number) => string;
  commands: string;
  navigate: string;
  select: string;
  close: string;
}
export const defaultCommandPaletteLabels: CommandPaletteLabels = {
  title: "Command palette",
  placeholder: "Type a command or search…",
  empty: (q) => `No results for “${q}”.`,
  results: (n) => (n === 1 ? "1 result" : `${n} results`),
  commands: "Commands",
  navigate: "navigate",
  select: "select",
  close: "close",
};

export interface CommandPaletteProps {
  commands: Command[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** e.g. "mod+k". `mod` is Cmd on Mac and Ctrl elsewhere. Pass `false` to turn the shortcut off. @default "mod+k" */
  hotkey?: string | false;
  /** Rendered inside a button that opens the palette. */
  trigger?: React.ReactNode;
  placeholder?: string;
  onQueryChange?: (query: string) => void;
  labels?: Partial<CommandPaletteLabels>;
  className?: string;
}

/* ───────────────────────── matching ───────────────────────── */

/** Higher is better; 0 means no match. */
function score(query: string, text: string): number {
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  if (t === q) return 100;
  if (t.startsWith(q)) return 80;
  if (t.split(/[\s\-_/]+/).some((w) => w.startsWith(q))) return 60;
  if (t.includes(q)) return 40;
  let i = 0;
  for (const ch of t) if (ch === q[i]) i++;
  return i === q.length ? 20 : 0;
}

function rank(cmd: Command, query: string): number {
  const fields: [string | undefined, number][] = [
    [cmd.label, 1],
    [cmd.keywords?.join(" "), 0.7],
    [cmd.description, 0.5],
    [cmd.group, 0.4],
  ];
  let best = 0;
  for (const [text, weight] of fields) if (text) best = Math.max(best, score(query, text) * weight);
  return best;
}

const matchesHotkey = (e: KeyboardEvent, hotkey: string) => {
  const parts = hotkey.toLowerCase().split("+");
  const key = parts[parts.length - 1];
  const wantMod = parts.includes("mod");
  const mod = e.metaKey || e.ctrlKey;
  return e.key.toLowerCase() === key && mod === wantMod && !e.altKey && (parts.includes("shift") ? e.shiftKey : !e.shiftKey);
};

/* ───────────────────────── component ───────────────────────── */

export function CommandPalette({
  commands,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  hotkey = "mod+k",
  trigger,
  placeholder,
  onQueryChange,
  labels: labelOverrides,
  className,
}: CommandPaletteProps) {
  const labels = { ...defaultCommandPaletteLabels, ...labelOverrides };
  const uid = React.useId();
  const controlled = openProp !== undefined;
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = controlled ? !!openProp : openState;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!controlled) setOpenState(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange],
  );

  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  // "closed" → "open" drives the enter transition; "closing" plays the exit before the dialog closes.
  const [phase, setPhase] = React.useState<"closed" | "open">("closed");
  const lastPointer = React.useRef({ x: -1, y: -1 });
  const pending = React.useRef<Command | null>(null);

  /* open / close the native dialog */
  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      setQuery("");
      setActive(0);
      document.documentElement.style.overflow = "hidden";
      const id = requestAnimationFrame(() => setPhase("open"));
      return () => cancelAnimationFrame(id);
    }
    if (!open && dialog.open) {
      setPhase("closed");
      const raw = getComputedStyle(dialog).getPropertyValue("--duration-fast").trim();
      const ms = raw.endsWith("ms") ? parseFloat(raw) : raw.endsWith("s") ? parseFloat(raw) * 1000 : 0;
      const t = setTimeout(
        () => {
          dialog.close();
          document.documentElement.style.overflow = "";
          const cmd = pending.current;
          pending.current = null;
          if (cmd) {
            if (cmd.onSelect) cmd.onSelect();
            else if (cmd.href) window.location.assign(cmd.href);
          }
        },
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : ms,
      );
      return () => clearTimeout(t);
    }
  }, [open]);

  React.useEffect(() => () => void (document.documentElement.style.overflow = ""), []);

  /* global hotkey */
  React.useEffect(() => {
    if (hotkey === false) return;
    const onKey = (e: KeyboardEvent) => {
      if (matchesHotkey(e, hotkey)) {
        e.preventDefault();
        setOpen(!open);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hotkey, open, setOpen]);

  /* filtering */
  const results = React.useMemo(() => {
    const q = query.trim();
    if (!q) return commands.map((c) => ({ c, s: 1 }));
    return commands
      .map((c) => ({ c, s: rank(c, q) }))
      .filter((r) => r.s > 0)
      .sort((a, b) => b.s - a.s);
  }, [commands, query]);
  const enabled = results.filter((r) => !r.c.disabled);
  const grouped = React.useMemo(() => {
    if (query.trim()) return [{ name: null as string | null, items: results.map((r) => r.c) }];
    const map = new Map<string | null, Command[]>();
    for (const { c } of results) {
      const k = c.group ?? labels.commands;
      map.set(k, [...(map.get(k) ?? []), c]);
    }
    return Array.from(map, ([name, items]) => ({ name, items }));
  }, [results, query, labels.commands]);

  const activeCmd = enabled[Math.min(active, enabled.length - 1)]?.c;
  React.useEffect(() => setActive(0), [query]);
  React.useEffect(() => {
    if (!activeCmd) return;
    listRef.current?.querySelector(`[data-id="${CSS.escape(activeCmd.id)}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeCmd]);

  const choose = (cmd: Command | undefined) => {
    if (!cmd || cmd.disabled) return;
    pending.current = cmd;
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const n = enabled.length;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (n === 0) return;
      const cur = Math.min(active, n - 1);
      setActive(e.key === "ArrowDown" ? (cur + 1) % n : (cur - 1 + n) % n);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(activeCmd);
    }
  };

  const listId = `${uid}-list`;
  const optId = (c: Command) => `${uid}-opt-${c.id}`;
  const hint = "text-xs text-muted-foreground";

  return (
    <>
      {trigger ? (
        <button
          type="button"
          data-slot="command-trigger"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm text-muted-foreground transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {trigger}
        </button>
      ) : null}

      <dialog
        ref={dialogRef}
        data-slot="command-palette"
        data-state={phase}
        aria-label={labels.title}
        onCancel={(e) => {
          e.preventDefault();
          setOpen(false);
        }}
        onClose={() => {
          if (open) setOpen(false);
        }}
        onMouseDown={(e) => {
          if (e.target === dialogRef.current) setOpen(false);
        }}
        className={cn(
          "m-0 mx-auto mt-[12vh] mb-auto w-[min(36rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-xl border border-border bg-popover p-0 text-popover-foreground shadow-lg",
          "opacity-0 transition-[opacity,translate] duration-(--duration-fast) ease-(--ease-enter) translate-y-(--distance-reveal) data-[state=open]:translate-y-0 data-[state=open]:opacity-100",
          "backdrop:bg-foreground/40 backdrop:opacity-0 backdrop:transition-opacity backdrop:duration-(--duration-fast) data-[state=open]:backdrop:opacity-100",
          "motion-reduce:translate-y-0",
          className,
        )}
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            ref={inputRef}
            autoFocus
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeCmd ? optId(activeCmd) : undefined}
            aria-label={labels.title}
            autoComplete="off"
            spellCheck={false}
            value={query}
            placeholder={placeholder ?? labels.placeholder}
            onChange={(e) => {
              setQuery(e.target.value);
              onQueryChange?.(e.target.value);
            }}
            onKeyDown={onKeyDown}
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={labels.commands}
          className="max-h-[min(20rem,50vh)] overflow-y-auto overscroll-contain p-2"
          onPointerLeave={() => (lastPointer.current = { x: -1, y: -1 })}
        >
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">{labels.empty(query.trim())}</p>
          ) : (
            grouped.map((g, gi) => (
              <div key={g.name ?? gi} role="group" aria-labelledby={g.name ? `${uid}-g${gi}` : undefined} aria-label={g.name ? undefined : labels.commands}>
                {g.name ? (
                  <div id={`${uid}-g${gi}`} role="presentation" className="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                    {g.name}
                  </div>
                ) : null}
                {g.items.map((c) => {
                  const isActive = c === activeCmd;
                  return (
                    <div
                      key={c.id}
                      id={optId(c)}
                      data-id={c.id}
                      role="option"
                      aria-selected={isActive}
                      aria-disabled={c.disabled || undefined}
                      data-active={isActive ? "" : undefined}
                      onPointerMove={(e) => {
                        const p = lastPointer.current;
                        if (p.x === e.clientX && p.y === e.clientY) return;
                        lastPointer.current = { x: e.clientX, y: e.clientY };
                        const idx = enabled.findIndex((r) => r.c === c);
                        if (idx >= 0) setActive(idx);
                      }}
                      onClick={() => choose(c)}
                      className="flex cursor-default items-center gap-3 rounded-lg px-3 py-2 text-sm aria-disabled:opacity-50 aria-selected:bg-muted"
                    >
                      {c.icon ? (
                        <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center text-muted-foreground [&>svg]:size-4">
                          {c.icon}
                        </span>
                      ) : null}
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate">{c.label}</span>
                        {c.description ? <span className={cn(hint, "truncate")}>{c.description}</span> : null}
                      </span>
                      {query.trim() && c.group ? <span className={hint}>{c.group}</span> : null}
                      {c.shortcut ? (
                        <span dir="ltr" className="flex shrink-0 gap-1">
                          {c.shortcut.map((k) => (
                            <kbd key={k} className="grid min-w-5 place-items-center rounded border border-border bg-background px-1 font-sans text-xs text-muted-foreground">
                              {k}
                            </kbd>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className={cn(hint, "hidden items-center gap-4 border-t border-border px-3 py-2 sm:flex")} aria-hidden="true">
          <span><kbd className="font-sans">↑↓</kbd> {labels.navigate}</span>
          <span><kbd className="font-sans">↵</kbd> {labels.select}</span>
          <span><kbd className="font-sans">esc</kbd> {labels.close}</span>
        </div>
        <p role="status" className="sr-only">
          {query.trim() ? labels.results(results.length) : ""}
        </p>
      </dialog>
    </>
  );
}

export default CommandPalette;
