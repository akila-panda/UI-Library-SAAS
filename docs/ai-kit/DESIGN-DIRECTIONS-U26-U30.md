# Design directions: U26–U30 (research phase 6)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U26 Toast:
- ADD live-region wiring: one always-mounted region; `role="status"` (polite) for success/info/loading, `role="alert"` only for blocking errors. Icon is aria-hidden and the text names the severity; never colour alone.
- ADD timer rules: auto-dismiss pauses on hover, focus-within and while the stack is expanded (also when the pointer moves between toasts); toasts with actions default to `persistent`; pause while the tab is hidden; Esc dismisses the focused toast. Never put the only copy of an error in a toast.
- ADD `undo`: single "Undo" action (literal label), 5–10s, past-tense copy ("Blob deleted", no "successfully"), countdown bar that pauses with the timer; rollback runs once.
- ADD promise toast that morphs loading → success/error in place (same box, content cross-fade at duration.fast, width glides with spring.snappy). Rich variant: avatar + title + description.
- CHANGE stack: newest slides in from the edge (distance.reveal), older toasts scale back behind; hover/focus expands with spring.gentle; swipe direction follows position (bottom → down, side → away from the edge, mirrored in RTL). Suppress toasts behind an open modal until it closes.
- FIX: SPECS says "wrap Sonner" but the source is custom; settle which and keep the `toast()` API. Replace the local direction hook with the shared useDirection.
- SIGNATURE "countdown hairline": the timer is a 1px primary hairline along the bottom edge that drains; on pause it holds and the border brightens to ring/40.
- Reduced motion: no scale-back, no slide (opacity only), bar stays.

## Design direction for U27 Empty State:
- ADD original SVG illustrations (search, inbox, data, error, offline, first-run), under 4 KB each, drawn with semantic tokens (muted, border, primary, foreground), animate once on mount ("Empty Bloom": strokes draw, then a single settle), no loops.
- ADD context rules: `variant: 'search'` for filters/queries (never a "create first item" CTA when data exists but is filtered out; offers Clear filters), `first-run` (full illustration, primary CTA, `tips` list), `error` (retry + help link, plain tone, no blame), `inline` for table bodies (text + one action, no illustration, matches table row height so the swap does not shift layout).
- ADD `compact` size for cards/side panels, secondary link action, configurable heading level. Copy pattern: call-and-response ("No customers yet" → "Add customer"). The action is the first focusable element.
- CHANGE view-state order in the demo: loading → error → empty → content, so an error never reads as empty.
- ADD live-region only for state changes that happen after load (search returns zero results): polite, announces the title once.
- SIGNATURE "bloom answers": the illustration's accent stroke draws toward the action button and the button's ring brightens to ring/40 once (duration.base).
- Reduced motion: illustration rendered complete, no draw.

## Design direction for U28 Stat / KPI Card:
- ADD delta chip: arrow + signed percentage + "vs last month" caption; colour by meaning not direction (`invert` for down-is-good metrics: churn, cost, latency; neutral metrics stay muted both ways). Flat shows a dash; zero previous shows "New", not an infinite percent; a partial period shows the comparison neutrally until it closes.
- ADD `target`: mini bar or ring with "of $60,000" text; hidden entirely when no target is set (never a fake 0%).
- CHANGE value: use the upgraded Number Ticker (animate on change, compact format, reserved width). One polite live region on settle.
- ADD sparkline with hover value (shared crosshair when inside a `ChartGroup`), comparison dashed behind it, incomplete last bucket dotted; decorative `aria-hidden` plus a visible text summary.
- ADD `loading` skeleton matching the final layout, `variant: 'default' | 'compact' | 'hero'`, and a clickable card as one link target with a focus ring (no nested interactive elements).
- SIGNATURE "delta lands last": value settles first, then the delta chip fades in at stagger.base × 2 so the change reads as the conclusion.
- Reduced motion: values jump, sparkline drawn, chip appears instantly.

## Design direction for U29 Progress:
- ADD `variant: 'ring' | 'gauge' | 'segmented' | 'activity-rings'` alongside bar/circle/steps. Every variant exposes role="progressbar" (or native `<progress>`) with aria-valuenow/min/max and `aria-valuetext` when the label differs from the number ("3 of 5 files"); the centre label is aria-hidden when it repeats the value.
- ADD centre label slot (Number Ticker), gradient stroke from tokens (primary → ring), and `buffer` (secondary lighter fill behind the value).
- ADD `ScrollProgress` (page or container): CSS scroll-driven `animation-timeline: scroll()` first, Motion fallback; transform-only; hidden from AT (decorative) unless a label is passed.
- CHANGE indeterminate: shimmer on a transform layer, paused by useActive (hidden or off-screen); a determinate bar never shimmers. Replace the local `useActive` and `useRtl` copies with the shared hooks; RTL fills from the end edge.
- ADD forced-colors support (system colours for track and fill) and a success state (ring fills to 100 then a check draws).
- SIGNATURE "fill, then settle": the fill leads with spring.gentle, then a short brighten at the leading edge (duration.fast) that fades as the value stops moving.
- Reduced motion: value jumps, shimmer replaced by a static striped fill.

## Design direction for U30 Combobox / Multi-select:
- KEEP the ARIA combobox pattern: focus stays on the input, `aria-activedescendant` drives the listbox, `aria-expanded/controls/autocomplete="list"`, `aria-multiselectable` for multiple. Announce result counts and "Selection cleared" politely.
- ADD virtualised list (fixed row height, 1k+ options, `aria-setsize/posinset`), highlighted match text (no layout change), recent-selections group, and "select all in group" for multiple.
- ADD async states: loading (skeleton rows), empty, error with retry; debounce about 250ms; cancel stale requests; keep previous results visible while loading.
- ADD chips: Backspace removes the last chip when the input is empty (announced), chips are removable buttons ("Remove <name>"), overflow becomes "+N" opening a popover list; `creatable` commits on Enter with validation text; `tags` mode for free-text tokens. Small screens open the list as a full-screen sheet.
- ADD chip add/remove with layout (spring.snappy, scale 0.9 → 1), list stagger capped at stagger.maxItems. Replace the plain "Searching…" status with the shared loading row.
- SIGNATURE "chip lands": a selected option flies a short distance.reveal into the field and the new chip's border flashes ring/40 once; removing reverses it.
- Reduced motion: chips appear and disappear instantly.
