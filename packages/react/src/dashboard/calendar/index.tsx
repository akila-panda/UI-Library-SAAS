"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export type CalendarView = "month" | "week" | "day";

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date | string | number;
  end: Date | string | number;
  /** Any CSS colour. Defaults to `var(--chart-1..5)`, cycling by event order. */
  color?: string;
}

export interface CalendarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Events to show. Multi-day events appear on every day they overlap. */
  events?: CalendarEvent[];
  /** Current view. Initial value; kept in sync if the prop changes. @default "month" */
  view?: CalendarView;
  onViewChange?: (view: CalendarView) => void;
  /** Anchor date (the month / week / day shown). Defaults to today. */
  date?: Date;
  onDateChange?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent, e: React.MouseEvent<HTMLButtonElement>) => void;
  onDateClick?: (date: Date) => void;
  /** BCP 47 tag used for names and formats. Defaults to the browser locale. */
  locale?: string;
  /** First day of the week, 0 (Sunday) to 6. Defaults to the locale's first day. */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Events shown per month cell before "+N more". @default 3 */
  maxEventsPerDay?: number;
}

type Normalised = Omit<CalendarEvent, "start" | "end"> & { start: Date; end: Date; hue: string };
type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const HOUR_ROW = "3rem";
const views: CalendarView[] = ["month", "week", "day"];

function localeWeekStart(locale?: string): Day {
  try {
    const tag = locale ?? (typeof navigator !== "undefined" ? navigator.language : "en-US");
    const l = new Intl.Locale(tag) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    const info = l.getWeekInfo?.() ?? l.weekInfo;
    if (info) return (info.firstDay % 7) as Day;
  } catch {
    /* fall through */
  }
  return 0;
}

function useIsRtl(ref: React.RefObject<HTMLElement | null>) {
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => {
    if (ref.current) setRtl(getComputedStyle(ref.current).direction === "rtl");
  });
  return rtl;
}

const ChevronIcon = ({ flip }: { flip?: boolean }) => (
  <svg
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className={cn("rtl:-scale-x-100", flip && "-scale-x-100 rtl:scale-x-100")}
  >
    <path d="m6 3.5 4.5 4.5L6 12.5" />
  </svg>
);

const navButton =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-border bg-background px-2 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Events of one day, packed into side-by-side lanes. */
function layoutDay(items: Normalised[], day: Date) {
  const d0 = startOfDay(day).getTime();
  const rows = items
    .map((e) => {
      const s = Math.max(e.start.getTime(), d0);
      const en = Math.min(Math.max(e.end.getTime(), e.start.getTime() + 30 * 60000), d0 + 86400000);
      return { e, s, en, lane: 0, lanes: 1 };
    })
    .sort((a, b) => a.s - b.s || b.en - a.en);
  const ends: number[] = [];
  rows.forEach((r) => {
    let lane = ends.findIndex((t) => t <= r.s);
    if (lane === -1) lane = ends.length;
    ends[lane] = r.en;
    r.lane = lane;
  });
  rows.forEach((r) => {
    r.lanes = Math.max(...rows.filter((o) => o.s < r.en && o.en > r.s).map((o) => o.lane + 1));
  });
  return { rows, d0 };
}

export function Calendar({
  events = [],
  view: viewProp = "month",
  onViewChange,
  date: dateProp,
  onDateChange,
  onEventClick,
  onDateClick,
  locale,
  weekStartsOn,
  maxEventsPerDay = 3,
  className,
  ...props
}: CalendarProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const rtl = useIsRtl(rootRef);
  const [view, setViewState] = React.useState<CalendarView>(viewProp);
  const [date, setDateState] = React.useState<Date>(() => startOfDay(dateProp ?? new Date()));
  React.useEffect(() => setViewState(viewProp), [viewProp]);
  React.useEffect(() => {
    if (dateProp) setDateState(startOfDay(dateProp));
  }, [dateProp]);

  const weekStart = weekStartsOn ?? localeWeekStart(locale);
  const dir = React.useRef(1);
  const wantFocus = React.useRef(false);

  const setDate = (next: Date, focus = false) => {
    const d = startOfDay(next);
    dir.current = d.getTime() >= date.getTime() ? 1 : -1;
    wantFocus.current = focus;
    setDateState(d);
    onDateChange?.(d);
  };
  const setView = (v: CalendarView) => {
    setViewState(v);
    onViewChange?.(v);
  };

  const fmt = React.useCallback((o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, o), [locale]);

  const items = React.useMemo<Normalised[]>(
    () =>
      events.map((e, i) => ({
        ...e,
        start: new Date(e.start),
        end: new Date(e.end),
        hue: e.color ?? `var(--chart-${(i % 5) + 1})`,
      })),
    [events],
  );
  const forDay = (d: Date) => {
    const a = startOfDay(d).getTime();
    const b = a + 86400000;
    return items
      .filter((e) => e.start.getTime() < b && Math.max(e.end.getTime(), e.start.getTime() + 1) > a)
      .sort((x, y) => x.start.getTime() - y.start.getTime());
  };

  const step = (n: 1 | -1) =>
    setDate(view === "month" ? addMonths(date, n) : view === "week" ? addWeeks(date, n) : addDays(date, n));

  const title = React.useMemo(() => {
    if (view === "month") return fmt({ month: "long", year: "numeric" }).format(date);
    if (view === "day") return fmt({ dateStyle: "full" }).format(date);
    const s = startOfWeek(date, { weekStartsOn: weekStart });
    const e = endOfWeek(date, { weekStartsOn: weekStart });
    return `${fmt({ month: "short", day: "numeric" }).format(s)} – ${fmt({ month: "short", day: "numeric", year: "numeric" }).format(e)}`;
  }, [view, date, weekStart, fmt]);

  const panelKey =
    view === "month"
      ? `m-${date.getFullYear()}-${date.getMonth()}`
      : view === "week"
        ? `w-${startOfWeek(date, { weekStartsOn: weekStart }).getTime()}`
        : `d-${date.getTime()}`;

  /* Directional slide; flips in RTL. Reduced motion: opacity only. */
  const slide = dir.current * (rtl ? -1 : 1);
  const panelVariants = {
    enter: (s: number) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: s * distance.reveal }),
    center: { opacity: 1, x: 0, transition: reduceMotion ? reducedTransition : spring.snappy },
    exit: (s: number) => ({
      opacity: 0,
      ...(reduceMotion ? {} : { x: s * -distance.reveal }),
      transition: reduceMotion ? reducedTransition : { duration: duration.fast, ease: ease.exit },
    }),
  };

  const gridRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!wantFocus.current) return;
    wantFocus.current = false;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${date.getTime()}"]`)?.focus();
  });
  React.useEffect(() => {
    if (view === "month") return;
    const el = rootRef.current?.querySelector<HTMLElement>("[data-scroll]");
    if (el) el.scrollTop = 8 * 3 * parseFloat(getComputedStyle(el).fontSize); // 08:00
  }, [view, panelKey]);

  const onGridKey = (e: React.KeyboardEvent) => {
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const rowStart = startOfWeek(date, { weekStartsOn: weekStart });
    const next =
      e.key === fwd ? addDays(date, 1)
      : e.key === back ? addDays(date, -1)
      : e.key === "ArrowDown" ? addDays(date, 7)
      : e.key === "ArrowUp" ? addDays(date, -7)
      : e.key === "PageDown" ? addMonths(date, 1)
      : e.key === "PageUp" ? addMonths(date, -1)
      : e.key === "Home" ? rowStart
      : e.key === "End" ? addDays(rowStart, 6)
      : null;
    if (next) {
      e.preventDefault();
      setDate(next, true);
    }
  };

  const weekdayLabels = (start: Date, style: "short" | "long") =>
    eachDayOfInterval({ start, end: addDays(start, 6) }).map((d) => fmt({ weekday: style }).format(d));

  const timeFmt = fmt({ hour: "numeric", minute: "2-digit" });
  const eventLabel = (e: Normalised) => `${e.title}, ${timeFmt.format(e.start)} – ${timeFmt.format(e.end)}`;

  const renderMonth = () => {
    const first = startOfWeek(startOfMonth(date), { weekStartsOn: weekStart });
    const last = endOfWeek(endOfMonth(date), { weekStartsOn: weekStart });
    const days = eachDayOfInterval({ start: first, end: last });
    const short = weekdayLabels(first, "short");
    const long = weekdayLabels(first, "long");
    const rows = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
    return (
      <div ref={gridRef} role="grid" aria-label={title} onKeyDown={onGridKey} className="flex flex-col">
        <div role="row" className="grid grid-cols-7 border-b border-border">
          {short.map((s, i) => (
            <div key={i} role="columnheader" aria-label={long[i]} className="px-2 py-2 text-start text-xs font-medium text-muted-foreground">
              {s}
            </div>
          ))}
        </div>
        {rows.map((row, ri) => (
          <div key={ri} role="row" className="grid grid-cols-7">
            {row.map((d) => {
              const evs = forDay(d);
              const shown = evs.slice(0, maxEventsPerDay);
              const hidden = evs.length - shown.length;
              const isFocus = isSameDay(d, date);
              const today = isSameDay(d, new Date());
              return (
                <div
                  key={d.getTime()}
                  role="gridcell"
                  data-date={d.getTime()}
                  tabIndex={isFocus ? 0 : -1}
                  aria-selected={isFocus}
                  aria-current={today ? "date" : undefined}
                  aria-label={`${fmt({ dateStyle: "full" }).format(d)}${evs.length ? `, ${evs.length} event${evs.length > 1 ? "s" : ""}` : ""}`}
                  onClick={() => {
                    setDate(d);
                    onDateClick?.(d);
                  }}
                  onKeyDown={(e) => {
                    if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      onDateClick?.(d);
                    }
                  }}
                  className={cn(
                    "flex min-h-20 cursor-pointer flex-col gap-1 border-b border-e border-border p-1.5 transition-colors duration-(--duration-instant) last:border-e-0 hover:bg-muted/50 sm:min-h-28",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                    !isSameMonth(d, date) && "text-muted-foreground/60",
                  )}
                >
                  <span
                    className={cn(
                      "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
                      today && "bg-primary font-medium text-primary-foreground",
                      isFocus && !today && "bg-muted font-medium text-foreground",
                    )}
                    aria-hidden="true"
                  >
                    {fmt({ day: "numeric" }).format(d)}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    {shown.map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        tabIndex={isFocus ? 0 : -1}
                        aria-label={eventLabel(e)}
                        style={{ "--ev": e.hue } as React.CSSProperties}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onEventClick?.(e, ev);
                        }}
                        className="flex w-full min-w-0 items-center gap-1.5 rounded-md bg-[color-mix(in_oklab,var(--ev)_16%,transparent)] px-1.5 py-0.5 text-start text-xs transition-colors duration-(--duration-instant) hover:bg-[color-mix(in_oklab,var(--ev)_26%,transparent)] focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <span className="size-1.5 shrink-0 rounded-full bg-[var(--ev)]" aria-hidden="true" />
                        <span className="truncate">{e.title}</span>
                      </button>
                    ))}
                    {hidden > 0 && (
                      <button
                        type="button"
                        tabIndex={isFocus ? 0 : -1}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setDate(d);
                          setView("day");
                        }}
                        className="rounded-md px-1.5 text-start text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        +{hidden} more
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    );
  };

  const renderTime = () => {
    const first = view === "week" ? startOfWeek(date, { weekStartsOn: weekStart }) : date;
    const days = view === "week" ? eachDayOfInterval({ start: first, end: addDays(first, 6) }) : [date];
    const hours = Array.from({ length: 24 }, (_, h) => h);
    const cols = view === "week" ? "grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]" : "grid-cols-[3.5rem_minmax(0,1fr)]";
    return (
      <div className="flex flex-col">
        <div className={cn("grid border-b border-border", cols)}>
          <div />
          {days.map((d) => (
            <button
              key={d.getTime()}
              type="button"
              onClick={() => {
                setDate(d);
                onDateClick?.(d);
              }}
              aria-label={fmt({ dateStyle: "full" }).format(d)}
              className="flex flex-col items-start gap-0.5 px-2 py-2 text-start focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <span className="text-xs font-medium text-muted-foreground">{fmt({ weekday: "short" }).format(d)}</span>
              <span className={cn("inline-flex size-7 items-center justify-center rounded-full text-sm tabular-nums", isSameDay(d, new Date()) && "bg-primary font-medium text-primary-foreground")}>
                {fmt({ day: "numeric" }).format(d)}
              </span>
            </button>
          ))}
        </div>
        <div data-scroll className="max-h-[32rem] overflow-y-auto">
          <div className={cn("grid", cols)} style={{ height: `calc(${HOUR_ROW} * 24)` }}>
            <div aria-hidden="true">
              {hours.map((h) => (
                <div key={h} className="pe-2 text-end text-[0.6875rem] tabular-nums text-muted-foreground" style={{ height: HOUR_ROW }}>
                  {h === 0 ? "" : fmt({ hour: "numeric" }).format(new Date(2000, 0, 1, h))}
                </div>
              ))}
            </div>
            {days.map((d) => {
              const { rows, d0 } = layoutDay(forDay(d), d);
              return (
                <div key={d.getTime()} role="list" aria-label={fmt({ dateStyle: "full" }).format(d)} className="relative border-s border-border">
                  <div aria-hidden="true">
                    {hours.map((h) => (
                      <div key={h} className="border-b border-border/60" style={{ height: HOUR_ROW }} />
                    ))}
                  </div>
                  {rows.map(({ e, s, en, lane, lanes }) => (
                    <button
                      key={e.id}
                      type="button"
                      role="listitem"
                      aria-label={eventLabel(e)}
                      onClick={(ev) => onEventClick?.(e, ev)}
                      style={
                        {
                          "--ev": e.hue,
                          top: `${((s - d0) / 86400000) * 100}%`,
                          height: `max(1.25rem, ${((en - s) / 86400000) * 100}%)`,
                          insetInlineStart: `${(lane / lanes) * 100}%`,
                          width: `${100 / lanes}%`,
                        } as React.CSSProperties
                      }
                      className="absolute overflow-hidden rounded-md border-s-2 border-[var(--ev)] bg-[color-mix(in_oklab,var(--ev)_18%,var(--background))] px-1.5 py-0.5 text-start text-xs transition-colors duration-(--duration-instant) hover:bg-[color-mix(in_oklab,var(--ev)_28%,var(--background))] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      <span className="block truncate font-medium">{e.title}</span>
                      <span className="block truncate tabular-nums text-muted-foreground">{timeFmt.format(e.start)}</span>
                    </button>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={rootRef}
      className={cn("w-full overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground", className)}
      {...props}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
        <h2 className="me-auto min-w-0 truncate text-base font-semibold tabular-nums" aria-live="polite">
          {title}
        </h2>
        <div className="flex items-center gap-1">
          <button type="button" className={navButton} aria-label={`Previous ${view}`} onClick={() => step(-1)}>
            <ChevronIcon flip />
          </button>
          <button type="button" className={navButton} onClick={() => setDate(new Date())}>
            Today
          </button>
          <button type="button" className={navButton} aria-label={`Next ${view}`} onClick={() => step(1)}>
            <ChevronIcon />
          </button>
        </div>
        <div role="group" aria-label="Calendar view" className="inline-flex rounded-lg border border-border bg-muted p-0.5">
          {views.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn(
                "h-7 rounded-md px-2.5 text-xs font-medium capitalize transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-ring",
                view === v ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="relative">
        <AnimatePresence initial={false} mode="popLayout" custom={slide}>
          <motion.div key={panelKey} custom={slide} variants={panelVariants} initial="enter" animate="center" exit="exit" data-slot="calendar-panel">
            {view === "month" ? renderMonth() : renderTime()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
