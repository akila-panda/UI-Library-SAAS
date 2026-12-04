"use client";

import * as React from "react";
import { DatePicker, rangePresets, type DateRange } from "./index";

export default function DatePickerDemo() {
  const [date, setDate] = React.useState<Date | null>(null);
  const [range, setRange] = React.useState<DateRange>({});
  const [dates, setDates] = React.useState<Date[]>([]);
  const presets = React.useMemo(() => rangePresets(), []);

  return (
    <div className="flex flex-wrap items-start justify-center gap-6 p-12 pb-72">
      <DatePicker aria-label="Due date" placeholder="Due date" value={date} onValueChange={setDate} minDate={new Date()} />
      <DatePicker aria-label="Report period" mode="range" placeholder="Report period" presets={presets} value={range} onValueChange={setRange} />
      <DatePicker aria-label="Blackout dates" mode="multiple" placeholder="Blackout dates" value={dates} onValueChange={setDates} />
    </div>
  );
}
