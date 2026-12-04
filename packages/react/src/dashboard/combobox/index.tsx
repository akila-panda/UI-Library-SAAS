"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

export interface ComboboxOption {
  label: string;
  value: string;
  /** Options with the same group are listed under one heading. */
  group?: string;
  icon?: React.ReactNode;
}

export interface ComboboxProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange"> {
  /** Static options. With `async`, these are shown until the first query returns. */
  options?: ComboboxOption[];
  /** Allow several values, shown as chips. */
  multiple?: boolean;
  /** Show a search box that filters the list. */
  searchable?: boolean;
  /** Offer "Create …" when the query matches no option. */
  creatable?: boolean;
  /** Load options for a query (debounced by `duration.base`). Replaces client-side filtering. */
  async?: (query: string) => Promise<ComboboxOption[]>;
  /** Chips shown before collapsing the rest into "+N". */
  maxDisplay?: number;
  /** Controlled value (always an array; one item in single mode). */
  value?: string[];
  /** Uncontrolled initial value. */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Called when the user creates an option. Return the option to store, or nothing to use the typed text. */
  onCreate?: (label: string) => ComboboxOption | void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
}

const Chevron = () => (
  <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m7 9 5 5 5-5" />
  </svg>
);
const Check = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);
const Cross = () => (
  <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
);

export function Combobox({
  options = [],
  multiple = false,
  searchable = true,
  creatable = false,
  async: load,
  maxDisplay = 3,
  value,
  defaultValue = [],
  onValueChange,
  onCreate,
  placeholder = "Select…",
  searchPlaceholder = "Search…",
  emptyText = "No results.",
  disabled,
  className,
  ...props
}: ComboboxProps) {
  const reduced = useReducedMotion();
  const listId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [inner, setInner] = React.useState<string[]>(defaultValue);
  const selected = value ?? inner;
  const [created, setCreated] = React.useState<ComboboxOption[]>([]);
  const [remote, setRemote] = React.useState<ComboboxOption[] | null>(null);
  const [status, setStatus] = React.useState<"idle" | "loading" | "error">("idle");
  const seen = React.useRef(new Map<string, ComboboxOption>());
  const requestId = React.useRef(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const list = React.useMemo(() => {
    const base = load && remote ? remote : options;
    const extra = created.filter((c) => !base.some((o) => o.value === c.value));
    const all = [...base, ...extra];
    all.forEach((o) => seen.current.set(o.value, o));
    options.forEach((o) => seen.current.set(o.value, o));
    return all;
  }, [load, remote, options, created]);

  const labelFor = (v: string) => seen.current.get(v)?.label ?? v;

  const commit = (next: string[]) => {
    if (value === undefined) setInner(next);
    onValueChange?.(next);
  };

  // Async search: debounce, ignore stale responses.
  React.useEffect(() => {
    if (!load || !open) return;
    const id = ++requestId.current;
    setStatus("loading");
    const t = window.setTimeout(() => {
      load(query)
        .then((res) => {
          if (id !== requestId.current) return;
          setRemote(res);
          setStatus("idle");
        })
        .catch(() => id === requestId.current && setStatus("error"));
    }, query ? duration.base * 1000 : 0);
    return () => window.clearTimeout(t);
  }, [load, query, open]);

  const toggle = (v: string) => {
    if (multiple) commit(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v]);
    else {
      commit([v]);
      setOpen(false);
    }
  };

  const create = () => {
    const label = query.trim();
    if (!label) return;
    const made = onCreate?.(label) ?? { label, value: label };
    setCreated((c) => [...c, made]);
    seen.current.set(made.value, made);
    toggle(made.value);
    setQuery("");
  };

  const groups = React.useMemo(() => {
    const map = new Map<string, ComboboxOption[]>();
    list.forEach((o) => map.set(o.group ?? "", [...(map.get(o.group ?? "") ?? []), o]));
    return [...map.entries()];
  }, [list]);

  const canCreate =
    creatable && query.trim() !== "" && !list.some((o) => o.label.toLowerCase() === query.trim().toLowerCase());

  const shown = multiple ? selected.slice(0, maxDisplay) : [];
  const hidden = multiple ? selected.length - shown.length : 0;
  const single = !multiple && selected[0] ? seen.current.get(selected[0]) ?? { label: selected[0], value: selected[0] } : null;

  // Chips fade in and out; neighbours slide into place with a layout spring (none under reduced motion).
  const chipMotion = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: reduced
      ? { duration: duration.fast, ease: ease.standard }
      : { layout: spring.snappy, opacity: { duration: duration.fast, ease: ease.standard } },
  };

  return (
    <Popover.Root open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQuery(""); }}>
      <Popover.Anchor asChild>
        <div
          data-slot="combobox"
          data-disabled={disabled || undefined}
          className={cn(
            "flex min-h-10 w-full min-w-56 items-center gap-1.5 rounded-[var(--radius)] border border-input bg-background ps-2 pe-3 text-sm",
            "focus-within:outline-2 focus-within:outline-ring data-[disabled]:opacity-50",
            className,
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            <AnimatePresence initial={false} mode="popLayout">
              {shown.map((v) => (
                <motion.span
                  key={v}
                  layout={!reduced}
                  {...chipMotion}
                  className="inline-flex items-center gap-1 rounded-md bg-muted py-0.5 ps-2 pe-1 text-xs font-medium text-foreground"
                >
                  {labelFor(v)}
                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={`Remove ${labelFor(v)}`}
                    onClick={() => commit(selected.filter((x) => x !== v))}
                    className="grid size-4 place-items-center rounded-sm text-muted-foreground hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Cross />
                  </button>
                </motion.span>
              ))}
              {hidden > 0 && (
                <motion.span
                  key="__more"
                  layout={!reduced}
                  {...chipMotion}
                  className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground"
                >
                  +{hidden}
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <Popover.Trigger asChild>
            <button
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-haspopup="listbox"
              aria-controls={open ? listId : undefined}
              disabled={disabled}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" && !open) {
                  e.preventDefault();
                  setOpen(true);
                }
                if (e.key === "Backspace" && multiple && selected.length) commit(selected.slice(0, -1));
              }}
              className="flex min-h-9 min-w-0 flex-1 items-center justify-between gap-2 text-start focus-visible:outline-none"
              {...props}
            >
              <span className={cn("flex min-w-0 items-center gap-2 truncate", (multiple ? selected.length : single) ? "text-foreground" : "text-muted-foreground")}>
                {single?.icon}
                {multiple ? (selected.length ? "" : placeholder) : single ? single.label : placeholder}
              </span>
              <Chevron />
            </button>
          </Popover.Trigger>
        </div>
      </Popover.Anchor>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className={cn(
            "z-50 w-(--radix-popover-trigger-width) min-w-56 overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-md outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
            "duration-(--duration-fast) ease-(--ease-enter)",
          )}
        >
          <Command shouldFilter={!load && searchable} loop>
            <div className={cn("border-b border-border", !searchable && "sr-only")}>
              <Command.Input
                ref={inputRef}
                value={query}
                onValueChange={setQuery}
                readOnly={!searchable}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !query && multiple && selected.length) commit(selected.slice(0, -1));
                }}
                className="h-10 w-full bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Command.List
              id={listId}
              aria-multiselectable={multiple || undefined}
              aria-busy={status === "loading" || undefined}
              className="max-h-64 overflow-y-auto p-1"
            >
              {status === "loading" && !remote && (
                <div className="px-3 py-6 text-center text-sm text-muted-foreground" role="status">Searching…</div>
              )}
              {status === "error" && (
                <div className="px-3 py-6 text-center text-sm text-destructive" role="alert">Something went wrong. Try again.</div>
              )}
              {status !== "error" && !canCreate && !(status === "loading" && !remote) && (
                <Command.Empty className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyText}</Command.Empty>
              )}
              {groups.map(([group, items], gi) => (
                <Command.Group
                  key={group || "__none"}
                  heading={group || undefined}
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  {items.map((o, i) => {
                    const on = selected.includes(o.value);
                    const order = gi === 0 ? i : stagger.maxItems; // beyond 8: no delay
                    return (
                      <Command.Item
                        key={o.value}
                        value={`${o.label} ${o.value}`}
                        keywords={[o.group ?? ""]}
                        onSelect={() => toggle(o.value)}
                        data-checked={on || undefined}
                        className="relative flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                      >
                        <motion.span
                          className="flex w-full items-center gap-2"
                          initial={query || reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: reduced ? duration.fast : duration.base,
                            ease: ease.enter,
                            delay: query || reduced ? 0 : Math.min(order, stagger.maxItems) * stagger.base,
                          }}
                        >
                          {o.icon && <span className="grid size-4 place-items-center text-muted-foreground">{o.icon}</span>}
                          <span className="flex-1 truncate">{o.label}</span>
                          <span className={cn("text-primary", !on && "invisible")}>
                            <Check />
                          </span>
                          {on && <span className="sr-only">selected</span>}
                        </motion.span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              ))}
              {canCreate && (
                <Command.Item
                  value={`__create ${query}`}
                  forceMount
                  onSelect={create}
                  className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm outline-none select-none data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground"
                >
                  Create “{query.trim()}”
                </Command.Item>
              )}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
