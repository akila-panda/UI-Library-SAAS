# Pro: Contact C Booking (`pro/contact/booking`)

**Variants:** one layout (summary panel + month calendar + time slots → details → confirmation). **Uses:** date grid, slot list, form validation (react-hook-form + zod). Deps: `motion`, `date-fns`, `react-hook-form`, `zod`.

**Props:** `title`, `description`, `host?: { name, role? }`, `duration?: number` (minutes, default 30), `getSlots?: (date: Date) => Slot[] | Promise<Slot[]>` (`Slot = { start: Date | string; available?: boolean }`; default: `dayStart`–`dayEnd` every `duration` min), `availableWeekdays?: number[]` (default Mon–Fri), `dayStart?`/`dayEnd?` (hours, 9/17), `minDate?`/`maxDate?`, `timeZone?` (default browser), `locale?`, `weekStartsOn?`, `onBook?: (booking) => Promise<void | string>`.

**Motion:** step panes slide ±`distance.reveal` (mirrored in RTL) with `spring.snappy`; month changes slide the same way; time slots stagger in (`stagger.base`, capped by `stagger.maxItems`) when the day changes; confirmation check reveals with clip-path.

**A11y:** date grid is `role="grid"` with roving tabindex (arrows, PageUp/Down, Home/End; swapped in RTL); unavailable days are disabled buttons; slots are a labelled group of toggle buttons; step changes move focus to the heading and announce in a live region; form errors use `role="alert"`.

**Reduced motion:** slides become a short fade, slot stagger removed, check fades in.
