"use client";

import * as React from "react";
import * as Popover from "@radix-ui/react-popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  addDays,
  addMonths,
  addYears,
  endOfMonth,
  endOfWeek,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
  subYears,
} from "date-fns";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring } from "@/lib/motion";

export type DateRange = { from?: Date; to?: Date };
export type DatePreset<T> = { label: string; value: T };
type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

interface BaseProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "onChange" | "children"> {
  /** Earliest selectable date. */
  minDate?: Date;
  /** Latest selectable date. */
  maxDate?: Date;
  /** BCP 47 tag for month and weekday names and the trigger text, e.g. "de-DE". @default browser */
  locale?: string;
  /** First day of the week, 0 (Sunday) to 6. @default from `locale` */
  weekStartsOn?: WeekDay;
  /** Trigger text when nothing is selected. */
  placeholder?: string;
}

export interface SingleDatePickerProps extends BaseProps {
  /** Selection mode. @default "single" */
  mode?: "single";
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (value: Date | null) => void;
  /** Shortcut buttons shown beside the calendar. */
  presets?: DatePreset<Date>[];
}
export interface RangeDatePickerProps extends BaseProps {
  mode: "range";
  value?: DateRange;
  defaultValue?: DateRange;
  onValueChange?: (value: DateRange) => void;
  presets?: DatePreset<DateRange>[];
}
export interface MultipleDatePickerProps extends BaseProps {
  mode: "multiple";
  value?: Date[];
  defaultValue?: Date[];
  onValueChange?: (value: Date[]) => void;
  presets?: DatePreset<Date[]>[];
}
export type DatePickerProps = SingleDatePickerProps | RangeDatePickerProps | MultipleDatePickerProps;

type Value = Date | null | DateRange | Date[];

/** Ready-made presets for `mode="range"`. */
export function rangePresets(now: Date = new Date()): DatePreset<DateRange>[] {
  const today = startOfDay(now);
  return [
    { label: "Today", value: { from: today, to: today } },
    { label: "Last 7 days", value: { from: subDays(today, 6), to: today } },
    { label: "Last 30 days", value: { from: subDays(today, 29), to: today } },
    { label: "This month", value: { from: startOfMonth(today), to: endOfMonth(today) } },
    { label: "Last month", value: { from: startOfMonth(subMonths(today, 1)), to: endOfMonth(subMonths(today, 1)) } },
  ];
}

const POP_SCALE = 0.95;
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

function localeWeekStart(locale?: string): WeekDay {
  try {
    const l = new Intl.Locale(locale ?? navigator.language) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return (((l.getWeekInfo?.() ?? l.weekInfo)?.firstDay ?? 7) % 7) as WeekDay;
  } catch {
    return 0;
  }
}

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(defaultValue);
  const controlled = value !== undefined;
  const set = React.useCallback(
    (v: T) => {
      if (!controlled) setInner(v);
      onChange?.(v);
    },
    [controlled, onChange],
  );
  return [controlled ? value : inner, set] as const;
}

/** Date picker in a popover. Single, range or multiple selection with presets, limits and locale-aware names. */
export function DatePicker(props: DatePickerProps) {
  const {
    mode = "single",
    value: valueProp,
    defaultValue,
    onValueChange,
    presets,
    minDate,
    maxDate,
    locale,
    weekStartsOn,
    placeholder,
    className,
    disabled,
    ...rest
  } = props as unknown as BaseProps & {
    mode?: "single" | "range" | "multiple";
    value?: Value;
    defaultValue?: Value;
    onValueChange?: (v: Value) => void;
    presets?: DatePreset<Value>[];
  };

  const reducedMotion = useReducedMotion();
  const empty: Value = mode === "range" ? {} : mode === "multiple" ? [] : null;
  const [value, setValue] = useControllable<Value>(valueProp, defaultValue ?? empty, onValueChange);
  const [open, setOpen] = React.useState(false);
  const [rtl, setRtl] = React.useState(false);
  const [view, setView] = React.useState(() => startOfMonth(new Date()));
  const [focus, setFocus] = React.useState(() => startOfDay(new Date()));
  const [anchor, setAnchor] = React.useState<Date | null>(null);
  const [hover, setHover] = React.useState<Date | null>(null);
  const [slide, setSlide] = React.useState(1);

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const focusRef = React.useRef<HTMLButtonElement>(null);
  const shouldFocus = React.useRef(false);

  const today = startOfDay(new Date());
  const weekStart = weekStartsOn ?? localeWeekStart(locale);
  const min = minDate && startOfDay(minDate);
  const max = maxDate && startOfDay(maxDate);
  const fmt = React.useCallback((o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o), [locale]);
  const blocked = (d: Date) => (!!min && isBefore(d, min)) || (!!max && isAfter(d, max));
  const clamp = (d: Date) => (min && isBefore(d, min) ? min : max && isAfter(d, max) ? max : d);

  const dates = Array.isArray(value) ? value : [];
  const range = !Array.isArray(value) && value && !(value instanceof Date) ? value : {};
  const single = value instanceof Date ? value : null;

  const text = (() => {
    const short = (d: Date) => fmt({ dateStyle: "medium" }).format(d);
    if (mode === "single") return single ? short(single) : "";
    if (mode === "multiple") return dates.length ? (dates.length <= 2 ? dates.map(short).join(", ") : `${dates.length} dates`) : "";
    const from = anchor ?? range.from;
    return from ? `${short(from)} – ${!anchor && range.to ? short(range.to) : "…"}` : "";
  })();

  const isSelected = (d: Date) =>
    mode === "single"
      ? !!single && isSameDay(d, single)
      : mode === "multiple"
        ? dates.some((x) => isSameDay(x, d))
        : [anchor ?? range.from, anchor ? null : range.to].some((x) => !!x && isSameDay(x, d));

  const span = (() => {
    if (mode !== "range") return null;
    const a = anchor ?? range.from;
    const b = anchor ? (hover ?? focus) : range.to;
    if (!a || !b) return null;
    return isBefore(a, b) ? { from: a, to: b } : { from: b, to: a };
  })();

  const choose = (d: Date) => {
    if (blocked(d)) return;
    setFocus(d);
    if (mode === "single") {
      setValue(d);
      setOpen(false);
    } else if (mode === "multiple") {
      setValue(dates.some((x) => isSameDay(x, d)) ? dates.filter((x) => !isSameDay(x, d)) : [...dates, d].sort((a, b) => +a - +b));
    } else if (!anchor) {
      setAnchor(d);
      setHover(d);
    } else {
      const [from, to] = isBefore(d, anchor) ? [d, anchor] : [anchor, d];
      setAnchor(null);
      setHover(null);
      setValue({ from, to });
      setOpen(false);
    }
  };

  const goTo = (next: Date, focusCell: boolean) => {
    const d = clamp(startOfDay(next));
    if (!isSameMonth(d, view)) {
      setSlide(isAfter(d, view) ? 1 : -1);
      setView(startOfMonth(d));
    }
    setFocus(d);
    shouldFocus.current = focusCell;
  };

  const step = (n: number) => {
    setSlide(n);
    setView((v) => addMonths(v, n));
    setFocus((f) => clamp(addMonths(f, n)));
  };

  const onOpenChange = (next: boolean) => {
    if (next) {
      const start = single ?? range.from ?? dates[0] ?? today;
      setRtl(!!triggerRef.current && getComputedStyle(triggerRef.current).direction === "rtl");
      const f = clamp(startOfDay(start));
      setView(startOfMonth(f));
      setFocus(f);
      shouldFocus.current = false;
    } else {
      setAnchor(null);
      setHover(null);
    }
    setOpen(next);
  };

  const applyPreset = (v: Value) => {
    setValue(v);
    const start = v instanceof Date ? v : Array.isArray(v) ? v[0] : v?.from;
    if (start) goTo(start, false);
    setAnchor(null);
    if (mode !== "multiple") setOpen(false);
  };

  React.useEffect(() => {
    if (shouldFocus.current) {
      focusRef.current?.focus();
      shouldFocus.current = false;
    }
  });

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const next =
      e.key === fwd ? addDays(focus, 1)
      : e.key === back ? subDays(focus, 1)
      : e.key === "ArrowDown" ? addDays(focus, 7)
      : e.key === "ArrowUp" ? subDays(focus, 7)
      : e.key === "Home" ? startOfWeek(focus, { weekStartsOn: weekStart })
      : e.key === "End" ? endOfWeek(focus, { weekStartsOn: weekStart })
      : e.key === "PageDown" ? (e.shiftKey ? addYears(focus, 1) : addMonths(focus, 1))
      : e.key === "PageUp" ? (e.shiftKey ? subYears(focus, 1) : subMonths(focus, 1))
      : null;
    if (!next) return;
    e.preventDefault();
    goTo(next, true);
  };

  const first = startOfWeek(view, { weekStartsOn: weekStart });
  const weeks = Array.from({ length: 6 }, (_, r) => Array.from({ length: 7 }, (_, c) => addDays(first, r * 7 + c)));
  const sign = rtl ? -1 : 1;
  const variants = {
    enter: (d: number) => (reducedMotion ? { opacity: 0 } : { opacity: 0, x: d * sign * distance.reveal }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => (reducedMotion ? { opacity: 0, transition: reduced } : { opacity: 0, x: -d * sign * distance.reveal, transition: { duration: duration.fast, ease: ease.exit } }),
  };
  const navBtn =
    "grid size-8 place-items-center rounded-lg border border-border bg-background transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40";

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Trigger asChild>
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          className={cn(
            "inline-flex h-10 min-w-56 items-center justify-between gap-3 rounded-lg border border-input bg-background px-3 text-sm transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
            !text && "text-muted-foreground",
            className,
          )}
          {...rest}
        >
          <span className="truncate tabular-nums">
            {text || placeholder || (mode === "range" ? "Pick a range" : mode === "multiple" ? "Pick dates" : "Pick a date")}
          </span>
          <svg viewBox="0 0 16 16" {...stroke} className="size-4 shrink-0 text-muted-foreground">
            <rect x="2.5" y="3.5" width="11" height="10" rx="2" />
            <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" />
          </svg>
        </button>
      </Popover.Trigger>

      <AnimatePresence>
        {open && (
          <Popover.Portal forceMount>
            <Popover.Content
              asChild
              forceMount
              align="start"
              sideOffset={8}
              collisionPadding={8}
              dir={rtl ? "rtl" : "ltr"}
              aria-label="Choose date"
              onOpenAutoFocus={(e) => {
                e.preventDefault();
                focusRef.current?.focus();
              }}
            >
              <motion.div
                className="z-50 flex max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-[var(--radius)] border border-border bg-popover text-popover-foreground shadow-lg shadow-foreground/10 sm:flex-row"
                style={{ transformOrigin: "var(--radix-popover-content-transform-origin)" }}
                initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: POP_SCALE }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? { opacity: 0, transition: reduced } : { opacity: 0, scale: POP_SCALE, transition: { duration: duration.fast, ease: ease.exit } }}
                transition={reducedMotion ? reduced : spring.snappy}
              >
                {presets && presets.length > 0 && (
                  <ul
                    aria-label="Presets"
                    className="m-0 flex list-none gap-1 overflow-x-auto border-b border-border p-2 sm:w-36 sm:flex-col sm:overflow-visible sm:border-b-0 sm:border-e"
                  >
                    {presets.map((p) => (
                      <li key={p.label}>
                        <button
                          type="button"
                          onClick={() => applyPreset(p.value)}
                          className="w-full whitespace-nowrap rounded-md px-2.5 py-1.5 text-start text-sm transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {p.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="w-72 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <button
                      type="button"
                      aria-label="Previous month"
                      className={navBtn}
                      disabled={!!min && isBefore(endOfMonth(subMonths(view, 1)), min)}
                      onClick={() => step(-1)}
                    >
                      <svg viewBox="0 0 16 16" {...stroke} className="size-4 -scale-x-100 rtl:scale-x-100">
                        <path d="m6 3.5 4.5 4.5L6 12.5" />
                      </svg>
                    </button>
                    <h2 aria-live="polite" className="text-sm font-medium tabular-nums">
                      {fmt({ month: "long", year: "numeric" }).format(view)}
                    </h2>
                    <button
                      type="button"
                      aria-label="Next month"
                      className={navBtn}
                      disabled={!!max && isAfter(startOfMonth(addMonths(view, 1)), max)}
                      onClick={() => step(1)}
                    >
                      <svg viewBox="0 0 16 16" {...stroke} className="size-4 rtl:-scale-x-100">
                        <path d="m6 3.5 4.5 4.5L6 12.5" />
                      </svg>
                    </button>
                  </div>

                  <div className="relative overflow-hidden">
                    <AnimatePresence mode="popLayout" initial={false} custom={slide}>
                      <motion.div
                        key={+view}
                        custom={slide}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={reducedMotion ? reduced : spring.snappy}
                        role="grid"
                        aria-label={fmt({ month: "long", year: "numeric" }).format(view)}
                        aria-multiselectable={mode !== "single"}
                        onKeyDown={onGridKeyDown}
                      >
                        <div role="row" className="grid grid-cols-7">
                          {weeks[0].map((d) => (
                            <div
                              key={+d}
                              role="columnheader"
                              aria-label={fmt({ weekday: "long" }).format(d)}
                              className="py-1 text-center text-xs font-medium text-muted-foreground"
                            >
                              {fmt({ weekday: "narrow" }).format(d)}
                            </div>
                          ))}
                        </div>
                        {weeks.map((week) => (
                          <div key={+week[0]} role="row" className="grid grid-cols-7">
                            {week.map((d) => {
                              const selected = isSelected(d);
                              const inSpan = !!span && !isBefore(d, span.from) && !isAfter(d, span.to);
                              const isStart = !!span && isSameDay(d, span.from);
                              const isEnd = !!span && isSameDay(d, span.to);
                              const isFocus = isSameDay(d, focus);
                              return (
                                <div
                                  key={+d}
                                  role="gridcell"
                                  aria-selected={selected || inSpan}
                                  className={cn(
                                    "flex justify-center",
                                    inSpan && "bg-primary/10",
                                    isStart && "rounded-s-full",
                                    isEnd && "rounded-e-full",
                                  )}
                                >
                                  <button
                                    ref={isFocus ? focusRef : undefined}
                                    type="button"
                                    tabIndex={isFocus ? 0 : -1}
                                    disabled={blocked(d)}
                                    aria-label={fmt({ dateStyle: "full" }).format(d)}
                                    aria-current={isSameDay(d, today) ? "date" : undefined}
                                    onClick={() => choose(d)}
                                    onPointerEnter={() => anchor && setHover(d)}
                                    className={cn(
                                      "size-9 rounded-full text-sm tabular-nums transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-30",
                                      !isSameMonth(d, view) && "text-muted-foreground/50",
                                      isSameDay(d, today) && !selected && "font-semibold text-primary",
                                      selected && "bg-primary font-medium text-primary-foreground hover:bg-primary",
                                    )}
                                  >
                                    {d.getDate()}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        ))}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {mode === "multiple" && (
                    <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
                      <span aria-live="polite" className="tabular-nums">{dates.length} selected</span>
                      <span className="flex gap-1">
                        <button type="button" disabled={!dates.length} onClick={() => setValue([])} className="rounded-md px-2 py-1 font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40">
                          Clear
                        </button>
                        <button type="button" onClick={() => setOpen(false)} className="rounded-md px-2 py-1 font-medium text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring">
                          Done
                        </button>
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            </Popover.Content>
          </Popover.Portal>
        )}
      </AnimatePresence>
    </Popover.Root>
  );
}
