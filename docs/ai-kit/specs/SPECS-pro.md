## Pro · Features E — Alternating Rows — `pro/features/alternating-rows`
Zig-zag rows: copy on one side, a visual on the other, flipping each row. For product pages that explain 3 to 5 capabilities in depth.

| Prop | Type | Default |
|---|---|---|
| features | `{ eyebrow?, title, description, points?: string[], visual: ReactNode, action?: ReactNode }[]` | — |
| title / description | ReactNode (section header) | — |
| startWith | "text" \| "visual" (which side the first row's copy sits on; `start` follows `dir`) | "text" |
| headingLevel | 2 \| 3 \| 4 \| 5 \| 6 (row titles; section title is one level above) | 3 |

**Layout:** stacked on mobile (copy, then visual); two columns from `md`, flipping each row.
**Motion:** each row reveals once when it nears the viewport: copy rises `distance.reveal` + fades with `ease.enter`, the visual follows one `stagger.base` later, points stagger (max 8). Content is visible before hydration and for above-the-fold rows. No loops, no scroll-linked motion.
**A11y:** `<section>` labelled by its title; rows are list items with real headings; visuals are provided by the consumer (give images an `alt`, mark decorative mocks `aria-hidden`).
**Reduced motion:** no movement, reveal is a 150 ms opacity fade.

## Pro · Features F — Feature Timeline — `pro/features/timeline`
Vertical timeline of steps or capabilities. A line fills down to each marker as it is reached.

| Prop | Type | Default |
|---|---|---|
| items | `{ title, description, meta?, icon?: ReactNode, visual?: ReactNode }[]` | — |
| layout | "side" \| "alternate" (alternate zig-zags around a centre line from `md`) | "side" |
| numbered | boolean (show the step number when an item has no `icon`) | true |
| title / description | ReactNode (section header) | — |
| headingLevel | 2 \| 3 \| 4 \| 5 \| 6 (item titles) | 3 |

**Motion:** when an item scrolls into the upper part of the viewport its marker fills (opacity + scale) and the line segment above it grows (`scaleY`, `ease.enter`); content reveals like Features E. Reached state is kept; no loops, no scroll hijacking.
**A11y:** `<ol>` of items with real headings; marker numbers are decorative (`aria-hidden`), the step label lives in `meta`; nothing depends on colour alone.
**Reduced motion:** markers and lines are shown in their final state; at most a 150 ms opacity fade.

## Pro · Waitlist C — Countdown Launch — `pro/waitlist/countdown`
Launch teaser: a live countdown to a date plus an email capture. After the date passes it swaps to a "we're live" state.

| Prop | Type | Default |
|---|---|---|
| launchAt | Date \| string \| number (the launch moment) | — |
| onSubmit | `(email) => void \| { position?: number } \| Promise<…>` (throw to show an error) | — |
| onLaunch | `() => void` (fires once when the countdown reaches zero while mounted) | — |
| title / description / eyebrow | ReactNode | — |
| joined | number (shows "N people already joined") | — |
| launchedContent | ReactNode (replaces countdown + form after launch) | "We're live" message |
| locale | string (date and number formatting) | browser |
| now | `() => number` (clock override for tests and demos) | `Date.now` |
| labels | `Partial<WaitlistCountdownLabels>` | English |
| headingLevel | 2 \| 3 \| 4 \| 5 \| 6 | 2 |

**Motion:** each digit rolls (`distance.reveal` / 2 + fade, `duration.fast`, `ease.enter`) when its value changes. The countdown only ticks while on screen and the tab is visible, and re-syncs from the clock on resume. Success message fades in.
**A11y:** `role="timer"` (no live announcements); digits are `aria-hidden` and a screen-reader sentence ("3 days, 4 hours, 12 minutes") updates once a minute. The launch date is visible text in a `<time>` so it reads without JS. Form uses a labelled input, inline `role="alert"` errors and a `role="status"` success message.
**Reduced motion:** digits swap instantly; no movement.
**RTL:** unit cards are a grid that mirrors; digits stay left-to-right.

## Pro · Auth C — Magic Link / OTP — `pro/auth/magic-link-otp`
Passwordless sign-in: enter email, then either follow the emailed link or type a one-time code.

| Prop | Type | Default |
|---|---|---|
| mode | "otp" \| "link" | "otp" |
| onSendCode | `(email) => void \| Promise<void>` (sends the code or the link; also used by resend) | — |
| onVerify | `(code, email) => void \| Promise<void>` (otp mode; throw to show an error) | — |
| onSuccess | `(email) => void` | — |
| length | number (code digits) | 6 |
| autoSubmit | boolean (verify as soon as the last digit is typed) | true |
| resendSeconds | number (cooldown before resend is enabled) | 30 |
| defaultEmail | string | "" |
| brand / terms / success | ReactNode | — |
| labels | `Partial<MagicLinkLabels>` | English |

**Steps:** email → code (or "check your email" in link mode) → done (otp only). Resend with a visible cooldown; "use a different email" goes back.
**Motion:** steps slide `distance.reveal` + fade (`duration.base`, `ease.enter`), direction mirrors in RTL; typed digits fade up; success icon fades up. Nothing loops.
**A11y:** the code is ONE real input (`autoComplete="one-time-code"`, numeric keypad, paste and SMS autofill work) with decorative slots drawn over it. Errors `role="alert"`, send/resend confirmations in a polite `role="status"`. Focus moves to the code input (or the step heading) when a step opens. Digits always render left-to-right.
**Reduced motion:** steps and digits only fade (150 ms).

## Pro · Dashboard E — Fintech Overview — `pro/dashboard/fintech-overview`
A money overview page body: total balance, account cards, cash flow, spending breakdown and recent transactions. Drop it inside Dashboard Shell. Self-contained (inline count-up, sparkline and charts); no chart library.

| Prop | Type | Default |
|---|---|---|
| balance | `{ total: number, change: number (percent over the period), periodLabel?: string }` | — |
| accounts | `{ id, name, type?, mask?, balance, series?: number[] }[]` | — |
| cashflow | `{ label, income, spend }[]` (one bar pair per period) | — |
| spending | `{ label, value }[]` (categories, shown as a share of the total) | — |
| transactions | `{ id, merchant, category, date: Date \| string, amount (negative = money out), pending?: boolean }[]` | — |
| currency | string (ISO 4217) | "USD" |
| locale | string | browser |
| onSelectAccount / onSelectTransaction | `(item) => void` (rows become buttons when given) | — |
| title / actions | ReactNode (page header and right-side actions) | "Overview" |
| labels | `Partial<FintechLabels>` | English |
| headingLevel | 1 \| 2 | 1 |

**Layout:** one column on mobile; from `lg` the cash flow chart sits beside the spending breakdown, and transactions run full width below.
**Motion:** total balance counts up once when first in view (`duration.hero`, `ease.enter`); sections reveal (`distance.reveal` + fade, staggered, max 8); sparklines draw with a clip-path; cash flow bars grow with `scaleY`; the spending bar grows with `scaleX`. All one-shot; no loops. Content is visible before hydration and for sections already on screen.
**A11y:** each section is a labelled region. Every chart has a visually hidden data table with the same numbers; bars and segments are `aria-hidden`. Gains and losses are shown with a sign and an arrow, never colour alone. Money is formatted with `Intl.NumberFormat` and the amount sign is announced ("minus"). Rows are real buttons only when a handler is passed.
**Reduced motion:** the balance shows its final value; everything else is in place, with at most a 150 ms fade.

## Pro · Security & Trust — `pro/sections/security-trust`
A section that shows how a product protects customer data: compliance badges, security practices and a few key facts. All content is passed in; nothing is claimed by default.

| Prop | Type | Default |
|---|---|---|
| badges | `{ name, description?, status?: "certified" \| "in-progress", icon?: ReactNode, href? }[]` | — |
| practices | `{ title, description, icon?: ReactNode }[]` | — |
| facts | `{ label, value }[]` (shown as a definition list, e.g. "Uptime", "Data region") | — |
| eyebrow / title / description | ReactNode | — |
| action | `{ label, href }` (e.g. "Visit the trust centre") | — |
| note | ReactNode (small print, e.g. "Last audit: March 2026") | — |
| labels | `Partial<SecurityTrustLabels>` | English |
| headingLevel | 2 \| 3 \| 4 \| 5 | 2 |

**Motion:** badges and practice cards reveal on entering the viewport (`distance.reveal` + fade, `duration.base`, `ease.enter`, staggered, max 8). One-shot; no loops. Content is visible without JS.
**A11y:** labelled section; badges and practices are lists; each badge shows its status as text ("Certified" / "In progress"), never colour alone; icons are decorative; `href` badges are real links.
**Reduced motion:** no movement, at most a 150 ms fade.
**RTL:** grids and icon placement use logical properties.

## Pro · Blog Index — `pro/sections/blog-index`
A listing of articles with an optional featured post, category filter and "Load more".

| Prop | Type | Default |
|---|---|---|
| posts | `{ id, title, excerpt?, href, date, category?, author?: { name, avatar? }, readTime?, image?: { src, alt } \| ReactNode, featured? }[]` | — |
| categories | string[] (filter options) | derived from posts |
| pageSize | number | 6 |
| locale | string | browser |
| eyebrow / title / description | ReactNode | — |
| renderLink | `(props: { href, className, children }) => ReactNode` (framework link) | `<a>` |
| labels | `Partial<BlogIndexLabels>` | English |
| headingLevel | 2 \| 3 \| 4 \| 5 | 2 |

**Layout:** the first post marked `featured` is a large two-column card; the rest are a 1/2/3-column grid.
**Motion:** posts fade up as they mount (CSS animation, staggered); filter changes and Load more animate only the posts that appear. No loops; visible without JS.
**A11y:** each post is an `<article>` whose title is the only link (the whole card is clickable via a stretched link); `<time dateTime>`; filter is a labelled group of buttons with `aria-pressed`; the result count is announced politely; "Load more" moves focus to the first new post; empty state when nothing matches.
**Reduced motion:** posts appear without movement.
**RTL:** mirrors via logical properties.

## Pro · About Page — `pro/pages/about`
A full "About us" page body: intro, key numbers, mission, values, milestones, team and a closing call to action. Every part except the intro is optional and all copy is passed in.

| Prop | Type | Default |
|---|---|---|
| eyebrow / title / description | ReactNode (intro) | — |
| image | `{ src, alt } \| ReactNode` (intro visual) | soft placeholder |
| stats | `{ value, label }[]` | — |
| mission | `{ title, body: ReactNode }` | — |
| values | `{ title, description, icon?: ReactNode }[]` | — |
| milestones | `{ year, title, description? }[]` | — |
| team | `{ name, role, avatar?, bio? }[]` | — |
| cta | `{ title, description?, action: { label, href } }` | — |
| labels | `Partial<AboutLabels>` (section headings) | English |
| headingLevel | 1 \| 2 | 1 |

**Layout:** intro text beside the visual from `md`; values 1/2/3 columns; team 2/3/4 columns; milestones a vertical list with the year in its own column.
**Motion:** each block reveals on entering the viewport (`distance.reveal` + fade, `duration.base`, `ease.enter`, staggered max 8). One-shot, no loops; visible without JS.
**A11y:** one h1 (intro); each section is a labelled region with an h2 and items as h3; stats are a `dl`; milestones an ordered list; avatars without a photo show initials and are decorative; images need `alt`.
**Reduced motion:** no movement, at most a 150 ms fade.
**RTL:** all spacing, alignment and the CTA arrow use logical properties.

## Pro · Invoice Page — `pro/pages/invoice`
A printable invoice view: parties, dates, status, line items, totals and payment details, with Download / Print / Pay actions. All figures are calculated from the line items, so they always add up.

| Prop | Type | Default |
|---|---|---|
| invoice | see below | — |
| onPay | `() => void \| Promise<void>` (shows "Pay now" while status is open or overdue; throw to show an error) | — |
| onDownload | `() => void` (shows a Download button when given) | — |
| onPrint | `() => void` | `window.print` |
| actions | ReactNode (extra buttons beside the built-in ones) | — |
| locale | string | browser |
| labels | `Partial<InvoiceLabels>` | English |
| headingLevel | 1 \| 2 | 1 |

`invoice`: `{ number, status: "draft" \| "open" \| "paid" \| "overdue" \| "void", issueDate, dueDate, paidAt?, currency (ISO 4217), from: Party, to: Party, items: { id, description, detail?, quantity, unitPrice, taxRate? (percent) }[], discount?: { label, amount }, notes?, terms?, payment?: ReactNode }` and `Party = { name, address?: string[], email?, taxId? }`.

**Maths:** each line is `quantity × unitPrice` rounded to the minor unit; tax is `taxRate` % of each line (before the discount); `total = subtotal − discount + tax`. All sums use whole minor units, so there are no floating-point drift errors.
**Layout:** a "paper" card; line items are a real table (scrolls sideways in a focusable region on narrow screens); totals are a definition list. Print: actions hidden, no card chrome.
**Motion:** the paper fades up once on entry (`distance.reveal`, `duration.base`, `ease.enter`); Pay shows a busy state. No loops; visible without JS.
**A11y:** table with caption, column headers and row-scoped description cells; status is text plus a symbol, never colour alone; amounts are left-to-right and tabular; Pay errors are `role="alert"`, the paid confirmation `role="status"`.
**Reduced motion:** no movement, at most a 150 ms fade.
**RTL:** layout mirrors; amounts and numbers stay left-to-right.

## Pro · Command Palette — `pro/overlays/command-palette`
A keyboard-first launcher: press Cmd/Ctrl+K, type to filter commands, arrow to move, Enter to run. Built on the native `<dialog>` (focus trap, Escape and inert background come from the browser). Self-contained; does not use the Dialog component.

| Prop | Type | Default |
|---|---|---|
| commands | `{ id, label, description?, group?, keywords?: string[], shortcut?: string[], icon?: ReactNode, href?, disabled?, onSelect?: () => void }[]` | — |
| open / defaultOpen / onOpenChange | controlled and uncontrolled open state | closed |
| hotkey | `string \| false` (e.g. `"mod+k"`; `mod` is Cmd on Mac, Ctrl elsewhere) | `"mod+k"` |
| trigger | ReactNode (renders a button that opens the palette, e.g. a "Search" field look-alike) | — |
| placeholder | string | "Type a command or search…" |
| onQueryChange | `(query) => void` | — |
| labels | `Partial<CommandPaletteLabels>` | English |

**Matching:** the query is matched against label, description, keywords and group. Better matches rank first: label starts with the query, a word starts with it, it appears inside, then letters in order ("gst" finds "Go to settings"). With no query, commands are grouped in the order given. `shortcut` is a display hint only; the palette does not register those keys.
**Selecting:** Enter or click closes the palette, then calls `onSelect` (or navigates to `href`). Disabled commands are skipped by the arrow keys.
**Motion:** panel and backdrop fade and move `distance.reveal` / 2 (`duration.fast`, `ease.enter`); closing plays the reverse before the dialog closes. Nothing loops.
**A11y:** ARIA combobox: the input has `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; results are a `listbox` of `option`s in labelled groups; the result count is announced in a polite status; focus returns to whatever opened the palette. Mouse and keyboard stay in sync (hover only moves the highlight when the pointer actually moves). Page scroll is locked while open.
**Reduced motion:** fade only, 150 ms.
**RTL:** layout mirrors; shortcut keys stay left-to-right.

## Pro · Usage & Billing Meter — `pro/sections/usage-billing-meter`
A plan summary with metered usage: animated bars, limit warnings, a pace forecast, overage costs and an estimated next invoice. Self-contained; no other component needed.

| Prop | Type | Default |
|---|---|---|
| plan | `{ name, price, interval: "month" \| "year", currency (ISO 4217), periodStart, renewsAt }` | — |
| meters | `{ id, label, description?, used, included: number \| null, unit?, overageRate?, overagePer? }[]` | — |
| onUpgrade / onManage | `() => void` (button shows only when given) | — |
| onAddMore | `(meterId) => void` (button on meters that are not "on track") | — |
| warnAt | number 0–1 | 0.8 |
| now | Date \| string \| number | current time |
| locale / labels / headingLevel | as other Pro blocks (headingLevel 1–3, default 2) | — |

**Status:** `included: null` is unlimited (no bar). With an `overageRate`: below `warnAt` "On track", from `warnAt` to 100% "Near limit", above 100% "Over limit" (overage is billed). With no `overageRate` it is a hard limit: at 100% "Limit reached".
**Maths:** overage = units over × `overageRate` ÷ `overagePer`, rounded to the minor unit; estimated total = plan price + overage. All sums in whole minor units. The forecast is `used ÷ fraction of the period elapsed`, hidden in the first 10% of the period and when there is no use.
**Layout:** one card: header (plan, price, renewal and days left, actions), a polite summary line, a list of meters, and an estimate list (definition list).
**Motion:** bars fill from the start edge once on entry (`scale` only, `duration.slow`, `ease.enter`, staggered by `stagger.base`); later value changes animate the same. Nothing loops. Visible without JS.
**A11y:** each bar is `role="meter"` named by its heading, with `aria-valuetext` that includes used, included, percent and overage; status is text plus a symbol; the summary is `role="status"`; Add more buttons name their meter.
**Reduced motion:** bars show their value at once, no animation.
**RTL:** bars fill from the right; amounts and numbers stay left-to-right.
