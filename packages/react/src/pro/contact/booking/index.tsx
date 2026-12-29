"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  addDays, addMonths, addMinutes, eachDayOfInterval, endOfMonth, endOfWeek, isBefore, isAfter, isSameDay, isSameMonth,
  startOfDay, startOfMonth, startOfWeek,
} from "date-fns";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export interface BookingSlot { start: Date | string; available?: boolean }
export interface BookingDetails { name: string; email: string; notes?: string }
export interface Booking extends BookingDetails { start: Date; end: Date; timeZone: string }

export interface BookingProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  host?: { name: string; role?: string };
  /** Meeting length in minutes. @default 30 */
  duration?: number;
  /** Slots for a day. Default: `dayStart`–`dayEnd` every `duration` minutes. */
  getSlots?: (date: Date) => BookingSlot[] | Promise<BookingSlot[]>;
  /** 0 = Sunday. @default [1,2,3,4,5] */
  availableWeekdays?: number[];
  /** @default 9 */
  dayStart?: number;
  /** @default 17 */
  dayEnd?: number;
  /** Earliest bookable day. @default today */
  minDate?: Date;
  maxDate?: Date;
  /** IANA zone for display. @default browser zone */
  timeZone?: string;
  locale?: string;
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Resolve to confirm. Return a string (or throw) to show an error on the details step. */
  onBook?: (booking: Booking) => Promise<void | string>;
}

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name."),
  email: z.string().min(1, "Enter your email.").email("Enter a valid email address."),
  notes: z.string().max(500, "Keep notes under 500 characters.").optional(),
});

type Step = "pick" | "details" | "done";
type Day = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const inputCls = (bad: boolean) =>
  cn("w-full rounded-lg border bg-background px-3 text-sm transition-colors duration-(--duration-instant) placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring", bad ? "border-destructive" : "border-border hover:border-ring/60");

function localeWeekStart(locale?: string): Day {
  try {
    const l = new Intl.Locale(locale ?? (typeof navigator !== "undefined" ? navigator.language : "en-US")) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
    const i = l.getWeekInfo?.() ?? l.weekInfo;
    if (i) return (i.firstDay % 7) as Day;
  } catch { /* fall through */ }
  return 0;
}

const Chevron = ({ flip }: { flip?: boolean }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={cn("rtl:-scale-x-100", flip && "-scale-x-100 rtl:scale-x-100")}><path d="m6 3.5 4.5 4.5L6 12.5" /></svg>
);

function ics(b: Booking, title: string) {
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "BEGIN:VEVENT", `DTSTART:${f(b.start)}`, `DTEND:${f(b.end)}`, `SUMMARY:${title}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(body)}`;
}

export function Booking({
  title, description, host, duration: minutes = 30, getSlots, availableWeekdays = [1, 2, 3, 4, 5], dayStart = 9, dayEnd = 17, minDate, maxDate,
  timeZone, locale, weekStartsOn, onBook, className, ...props
}: BookingProps) {
  const reduce = useReducedMotion();
  const uid = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const today = React.useMemo(() => startOfDay(new Date()), []);
  const min = startOfDay(minDate ?? today);
  const zone = timeZone ?? (typeof Intl !== "undefined" ? Intl.DateTimeFormat().resolvedOptions().timeZone : "UTC");
  const ws = weekStartsOn ?? localeWeekStart(locale);
  const fmt = React.useCallback((o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: zone, ...o }), [locale, zone]);

  const [step, setStep] = React.useState<Step>("pick");
  const [rtl, setRtl] = React.useState(false);
  const [focus, setFocus] = React.useState<Date>(() => {
    let d = min;
    for (let i = 0; i < 60 && !availableWeekdays.includes(d.getDay()); i++) d = addDays(d, 1);
    return d;
  });
  const [selected, setSelected] = React.useState<Date | null>(null);
  const [slots, setSlots] = React.useState<BookingSlot[] | null>(null);
  const [slot, setSlot] = React.useState<Date | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [booked, setBooked] = React.useState<Booking | null>(null);
  const dir = React.useRef(1);
  const wantFocus = React.useRef(false);
  React.useEffect(() => { if (rootRef.current) setRtl(getComputedStyle(rootRef.current).direction === "rtl"); }, []);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<BookingDetails>({
    mode: "onTouched",
    defaultValues: { name: "", email: "", notes: "" },
    resolver: async (values) => {
      const r = schema.safeParse(values);
      if (r.success) return { values: r.data, errors: {} };
      const errs: Record<string, { type: string; message: string }> = {};
      for (const i of r.error.issues) { const k = String(i.path[0]); if (!errs[k]) errs[k] = { type: i.code, message: i.message }; }
      return { values: {}, errors: errs };
    },
  });

  const blocked = (d: Date) => isBefore(d, min) || (maxDate ? isAfter(d, startOfDay(maxDate)) : false) || !availableWeekdays.includes(d.getDay());

  const defaultSlots = React.useCallback((d: Date): BookingSlot[] => {
    const out: BookingSlot[] = [];
    let t = new Date(d); t.setHours(dayStart, 0, 0, 0);
    const end = new Date(d); end.setHours(dayEnd, 0, 0, 0);
    while (!isAfter(addMinutes(t, minutes), end)) { out.push({ start: t, available: isAfter(t, new Date()) }); t = addMinutes(t, minutes); }
    return out;
  }, [dayStart, dayEnd, minutes]);

  React.useEffect(() => {
    if (!selected) return;
    let live = true;
    setSlots(null);
    Promise.resolve((getSlots ?? defaultSlots)(selected)).then((s) => live && setSlots(s));
    return () => { live = false; };
  }, [selected, getSlots, defaultSlots]);

  React.useEffect(() => { if (wantFocus.current) { wantFocus.current = false; gridRef.current?.querySelector<HTMLElement>(`[data-t="${focus.getTime()}"]`)?.focus(); } });
  React.useEffect(() => { if (step !== "pick" || selected === null) headingRef.current?.focus({ preventScroll: true }); }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (d: Date, f = false) => { dir.current = d >= focus ? 1 : -1; wantFocus.current = f; setFocus(startOfDay(d)); };
  const onKey = (e: React.KeyboardEvent) => {
    const fw = rtl ? "ArrowLeft" : "ArrowRight", bk = rtl ? "ArrowRight" : "ArrowLeft";
    const row = startOfWeek(focus, { weekStartsOn: ws });
    const n = e.key === fw ? addDays(focus, 1) : e.key === bk ? addDays(focus, -1) : e.key === "ArrowDown" ? addDays(focus, 7) : e.key === "ArrowUp" ? addDays(focus, -7)
      : e.key === "PageDown" ? addMonths(focus, 1) : e.key === "PageUp" ? addMonths(focus, -1) : e.key === "Home" ? row : e.key === "End" ? addDays(row, 6) : null;
    if (n) { e.preventDefault(); go(n, true); }
  };

  const goStep = (s: Step) => { dir.current = s === "pick" ? -1 : 1; setStep(s); setError(null); };
  const submit = handleSubmit(async (v) => {
    if (!slot) return;
    const b: Booking = { ...v, start: slot, end: addMinutes(slot, minutes), timeZone: zone };
    setError(null);
    try {
      const res = await onBook?.(b);
      if (typeof res === "string") return setError(res);
      setBooked(b); goStep("done");
    } catch (e) { setError(e instanceof Error ? e.message : "Could not book this time. Try again."); }
  });

  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(focus), { weekStartsOn: ws }), end: endOfWeek(endOfMonth(focus), { weekStartsOn: ws }) });
  const weeks = Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  const slide = dir.current * (rtl ? -1 : 1);
  const pane = {
    enter: (s: number) => (reduce ? { opacity: 0 } : { opacity: 0, x: s * distance.reveal }),
    center: { opacity: 1, x: 0, transition: reduce ? reducedTransition : spring.snappy },
    exit: (s: number) => ({ opacity: 0, ...(reduce ? {} : { x: -s * distance.reveal }), transition: reduce ? reducedTransition : { duration: duration.fast, ease: ease.exit } }),
  };
  const err = (k: keyof BookingDetails) => errors[k]?.message;
  const when = slot ? `${fmt({ dateStyle: "full" }).format(slot)}, ${fmt({ timeStyle: "short" }).format(slot)} – ${fmt({ timeStyle: "short" }).format(addMinutes(slot, minutes))}` : "";
  const navBtn = cn("inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background hover:bg-muted", ring);

  return (
    <div ref={rootRef} className={cn("mx-auto w-full max-w-4xl overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground md:grid md:grid-cols-[16rem_1fr]", className)} {...props}>
      <aside className="border-b border-border p-5 md:border-b-0 md:border-e">
        {host && <p className="text-sm text-muted-foreground">{host.name}{host.role && <span> · {host.role}</span>}</p>}
        <h2 className="mt-1 text-xl font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
        <ul className="mt-4 flex flex-col gap-2 text-sm text-muted-foreground">
          <li className="flex items-center gap-2"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M8 4.5V8l2.5 1.5" /></svg>{minutes} min</li>
          <li className="flex items-center gap-2"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6" /><path d="M2 8h12M8 2c2 2 2 10 0 12M8 2c-2 2-2 10 0 12" /></svg>{zone.replace(/_/g, " ")}</li>
          {slot && step !== "pick" && <li className="flex items-start gap-2 text-foreground"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" className="mt-0.5 shrink-0"><rect x="2.5" y="3.5" width="11" height="10" rx="2" /><path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" /></svg><span>{when}</span></li>}
        </ul>
      </aside>

      <div className="relative min-w-0 overflow-hidden p-5">
        <p className="sr-only" aria-live="polite">{step === "pick" ? "Step 1 of 3: choose a date and time" : step === "details" ? "Step 2 of 3: your details" : "Booking confirmed"}</p>
        <AnimatePresence mode="wait" initial={false} custom={slide}>
          <motion.div key={step} custom={slide} variants={pane} initial="enter" animate="center" exit="exit">
            {step === "pick" && (
              <div className="grid gap-6 lg:grid-cols-[1fr_12rem]">
                <div>
                  <h3 ref={headingRef} tabIndex={-1} className="mb-3 text-sm font-semibold focus-visible:outline-none">Select a date</h3>
                  <div className="mb-2 flex items-center justify-between">
                    <button type="button" className={navBtn} aria-label="Previous month" onClick={() => go(addMonths(focus, -1))}><Chevron flip /></button>
                    <p className="text-sm font-medium tabular-nums" aria-live="polite">{fmt({ month: "long", year: "numeric" }).format(focus)}</p>
                    <button type="button" className={navBtn} aria-label="Next month" onClick={() => go(addMonths(focus, 1))}><Chevron /></button>
                  </div>
                  <div className="overflow-hidden">
                    <AnimatePresence initial={false} mode="popLayout" custom={slide}>
                      <motion.div key={`${focus.getFullYear()}-${focus.getMonth()}`} custom={slide} variants={pane} initial="enter" animate="center" exit="exit">
                        <div ref={gridRef} role="grid" aria-label={fmt({ month: "long", year: "numeric" }).format(focus)} onKeyDown={onKey}>
                          <div role="row" className="grid grid-cols-7">
                            {weeks[0].map((d) => <div key={+d} role="columnheader" aria-label={fmt({ weekday: "long" }).format(d)} className="py-1 text-center text-xs font-medium text-muted-foreground">{fmt({ weekday: "narrow" }).format(d)}</div>)}
                          </div>
                          {weeks.map((w, i) => (
                            <div key={i} role="row" className="grid grid-cols-7">
                              {w.map((d) => {
                                const off = blocked(d), sel = !!selected && isSameDay(d, selected), foc = isSameDay(d, focus);
                                return (
                                  <div key={+d} role="gridcell" aria-selected={sel} className="grid place-items-center p-0.5">
                                    <button type="button" data-t={+d} tabIndex={foc ? 0 : -1} disabled={off} aria-label={fmt({ dateStyle: "full" }).format(d)} aria-current={isSameDay(d, today) ? "date" : undefined}
                                      onClick={() => { setFocus(d); setSelected(d); setSlot(null); }}
                                      className={cn("size-10 rounded-full text-sm tabular-nums transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-ring",
                                        !isSameMonth(d, focus) && "opacity-60",
                                        off ? "pointer-events-none text-muted-foreground opacity-30" : "bg-primary/10 font-medium text-primary hover:bg-primary/20",
                                        sel && "bg-primary text-primary-foreground hover:bg-primary/90")}>
                                      {fmt({ day: "numeric" }).format(d)}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold">{selected ? fmt({ weekday: "long", month: "short", day: "numeric" }).format(selected) : "Select a time"}</h3>
                  {!selected && <p className="text-sm text-muted-foreground">Pick a day to see open times.</p>}
                  {selected && slots === null && <p className="text-sm text-muted-foreground" aria-busy="true">Loading times…</p>}
                  {selected && slots?.length === 0 && <p className="text-sm text-muted-foreground">No times left on this day.</p>}
                  {selected && slots && slots.length > 0 && (
                    <div role="group" aria-label="Available times" className="flex max-h-72 flex-col gap-2 overflow-y-auto pe-1">
                      {slots.map((s, i) => {
                        const d = new Date(s.start), off = s.available === false;
                        return (
                          <motion.button key={`${selected.getTime()}-${+d}`} type="button" disabled={off} aria-pressed={!!slot && +slot === +d}
                            initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal }} animate={{ opacity: 1, y: 0 }}
                            transition={reduce ? reducedTransition : { ...spring.snappy, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                            onClick={() => { setSlot(d); goStep("details"); }}
                            className={cn("h-10 rounded-lg border border-primary/40 text-sm font-medium tabular-nums text-primary transition-colors duration-(--duration-instant) hover:bg-primary hover:text-primary-foreground disabled:pointer-events-none disabled:border-border disabled:text-muted-foreground disabled:line-through disabled:opacity-50", ring)}>
                            {fmt({ timeStyle: "short" }).format(d)}
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === "details" && (
              <form onSubmit={submit} noValidate className="mx-auto flex max-w-md flex-col gap-4">
                <h3 ref={headingRef} tabIndex={-1} className="text-lg font-semibold focus-visible:outline-none">Your details</h3>
                {([["name", "Name", "name", "text"], ["email", "Email", "email", "email"]] as const).map(([k, label, ac, type]) => (
                  <div key={k} className="flex flex-col gap-1.5">
                    <label htmlFor={`${uid}-${k}`} className="text-sm font-medium">{label}</label>
                    <input id={`${uid}-${k}`} type={type} autoComplete={ac} className={cn(inputCls(!!errors[k]), "h-10")} aria-invalid={!!errors[k]} aria-describedby={errors[k] ? `${uid}-${k}-e` : undefined} {...register(k)} />
                    {err(k) && <p id={`${uid}-${k}-e`} role="alert" className="text-sm text-destructive">{err(k)}</p>}
                  </div>
                ))}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor={`${uid}-notes`} className="text-sm font-medium">Anything we should know? <span className="font-normal text-muted-foreground">(optional)</span></label>
                  <textarea id={`${uid}-notes`} rows={3} className={cn(inputCls(!!errors.notes), "resize-y py-2")} {...register("notes")} />
                  {err("notes") && <p role="alert" className="text-sm text-destructive">{err("notes")}</p>}
                </div>
                <div role="alert" className={error ? "rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive" : "sr-only"}>{error}</div>
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                  <button type="button" onClick={() => goStep("pick")} className={cn("inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted", ring)}>Back</button>
                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className={cn("inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-70", ring)}>{isSubmitting ? "Booking…" : "Confirm booking"}</button>
                </div>
              </form>
            )}

            {step === "done" && booked && (
              <div className="mx-auto flex max-w-md flex-col items-center py-6 text-center">
                <motion.span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-primary text-primary-foreground"
                  initial={reduce ? { opacity: 0 } : { clipPath: rtl ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)" }} animate={{ opacity: 1, clipPath: "inset(0 0% 0 0%)" }}
                  transition={reduce ? reducedTransition : { duration: duration.slow, ease: ease.enter }}>
                  <svg viewBox="0 0 16 16" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 8.5 3.2 3.2L13 4.5" /></svg>
                </motion.span>
                <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-xl font-semibold focus-visible:outline-none">You're booked</h3>
                <p className="mt-2 text-sm text-muted-foreground">{when}</p>
                <p className="mt-1 text-sm text-muted-foreground">A confirmation is on its way to <span className="font-medium text-foreground">{booked.email}</span>.</p>
                <a href={ics(booked, typeof title === "string" ? title : "Meeting")} download="meeting.ics" className={cn("mt-6 inline-flex h-10 items-center rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted", ring)}>Add to calendar</a>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
