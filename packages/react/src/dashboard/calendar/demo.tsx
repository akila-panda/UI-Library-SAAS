"use client";

import * as React from "react";
import { Calendar, type CalendarEvent, type CalendarView } from "./index";

const at = (dayOffset: number, h: number, m = 0, len = 60): Pick<CalendarEvent, "start" | "end"> => {
  const s = new Date();
  s.setHours(h, m, 0, 0);
  s.setDate(s.getDate() + dayOffset);
  return { start: s, end: new Date(s.getTime() + len * 60000) };
};

const events: CalendarEvent[] = [
  { id: 1, title: "Sprint planning", ...at(0, 9, 30, 90) },
  { id: 2, title: "Design review", ...at(0, 10, 0, 60) },
  { id: 3, title: "Lunch with Maya", ...at(0, 12, 30, 60) },
  { id: 4, title: "Customer call", ...at(1, 15, 0, 45) },
  { id: 5, title: "Release v2.4", ...at(2, 11, 0, 120) },
  { id: 6, title: "1:1 with Sam", ...at(3, 14, 0, 30) },
  { id: 7, title: "Team offsite", ...at(5, 9, 0, 480) },
  { id: 8, title: "Roadmap sync", ...at(-2, 13, 0, 60) },
  { id: 9, title: "Retro", ...at(-4, 16, 0, 60) },
  { id: 10, title: "Standup", ...at(0, 9, 0, 15) },
];

export default function CalendarDemo() {
  const [picked, setPicked] = React.useState<string>("Click a day or an event");
  const [view, setView] = React.useState<CalendarView>("month");
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 p-4">
      <Calendar
        events={events}
        view={view}
        onViewChange={setView}
        onEventClick={(e) => setPicked(`Event: ${e.title}`)}
        onDateClick={(d) => setPicked(`Day: ${d.toDateString()}`)}
      />
      <p className="text-sm text-muted-foreground" aria-live="polite">{picked}</p>
    </div>
  );
}

/** Locale-aware example: Arabic names, week starting Saturday. */
export function CalendarArabicDemo() {
  return (
    <div dir="rtl" className="mx-auto w-full max-w-4xl p-4">
      <Calendar events={events} locale="ar-EG" weekStartsOn={6} />
    </div>
  );
}
