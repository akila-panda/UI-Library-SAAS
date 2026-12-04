# Design directions: U16–U20 (research phase 4)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U16 Data Table:
- ADD floating bulk-actions bar anchored bottom-centre, rises on first selection (spring.snappy, distance.reveal), shows "N selected · actions · clear · select all N rows". Destructive actions confirm and state the count. Focus stays on the table; Esc clears selection.
- ADD column pinning (start edge, one or two columns), resizing (pointer + keyboard arrows on the resize handle) and a density toggle. Numbers right-aligned with tabular-nums, text start-aligned, headers match their content.
- ADD saved views as one serialisable object (sort, filters, visibility, pinning, density); optional URL sync via `viewKey`. Views switch with no row motion beyond a duration.fast fade.
- CHANGE keyboard: true grid navigation (arrows, Home/End, Ctrl+Home/End, Space selects, Shift+Space extends). Roving tabindex stays; `role="grid"` is kept only when navigation is implemented.
- ADD skeleton that copies the real column widths and row height (no layout shift), plus error and empty states via Empty State. Row enter/exit and sort indicators are the only motion.
- ADD virtualisation hint at 1k+ rows (`virtualize` prop, fixed row height) and keep sticky header with a border hairline that appears only after scroll (one sentinel observer).
- SIGNATURE "selection settles": the bulk bar's count rolls with the Number Ticker odometer, and selected rows get a primary/8 tint that fades in at duration.fast.
- Reduced motion: bar fades only, no row motion, tint stays.

## Design direction for U17 Charts:
- ADD one premium tooltip: follows the cursor with spring.snappy, shows series swatch + shape (never colour alone), formatted values sorted by value, and the delta against the comparison period. Single / all / none modes. Touch: tap pins it; keyboard: arrow keys move the crosshair with the same readout.
- ADD vertical crosshair (dashed, border colour) and an optional shared crosshair across charts in one `ChartGroup`, so sparklines and the main chart read the same instant.
- ADD `comparison` series: previous period, dashed, 50% opacity of the same chart-* token, with a legend entry and a "vs <range>" caption.
- ADD gradient area fills from chart-* tokens (top 24% → 0%), one definition per series, ids from useId.
- ADD legend toggling: hide/show a series with an opacity + path-length ease (duration.base), at least one series stays on. Tick density adapts to container width (ResizeObserver), with hours/days/weeks bucketing hints.
- CHANGE a11y: hidden data table stays in sync and gets a visible "View as table" toggle; chart has a text summary (range, min, max, trend). Replace local RTL state with the shared useDirection hook and key rows by datum id, not index.
- ADD loading skeleton and empty state; Donut/Sparkline centre-label slots.
- SIGNATURE "crosshair lands": on first hover the line draws from the cursor point outward (duration.fast) and the active dot scales 0 → 1 (spring.snappy).
- Reduced motion: no draw-in, tooltip jumps, crosshair instant.

## Design direction for U18 Pagination:
- ADD summary "Showing 21–40 of 1,234" (Intl.NumberFormat), one polite live region that announces the new page and range after the change settles. Keep `aria-current="page"` and nav label; add a unique label when several paginations share a page.
- ADD page-size selector (menu, not native select) and a jump-to-page input: numeric, clamps on Enter, error text on out-of-range, never clamps while typing.
- ADD `variant: 'cursor'` (prev/next + range only, for unknown totals) and keep `numbers`, `simple`, `load-more`. When total is unknown, show up to 4 numbers plus prev/next.
- CHANGE indicator: the sliding active pill measures its target item and never overlaps neighbours at any width; it jumps (no glide) when the window slides and numbers re-flow. Ellipsis items are not focusable.
- ADD shortcuts (←/→) only when focus is inside the linked table or the pagination; never global. Compact layout below the container breakpoint: prev/next + "Page 3 of 12".
- SIGNATURE "range settles": the range numbers cross-fade with a distance.reveal ÷ 2 slide in the direction of travel (forward up, back down).
- RTL: arrows and slide direction flip. Reduced motion: indicator jumps, no cross-fade.

## Design direction for U19 Stepper:
- ADD `StepperContent`: forward slides one way, back the other (distance.reveal × 2, spring.gentle), mirrored in RTL. Content height animates with a measured wrapper (no jump); first render has no animation.
- ADD per-step `status` (complete | current | upcoming | error | optional). Error shows icon + text, never colour alone; optional shows "(optional)" text. Icons carry text equivalents.
- ADD `canProceed` (sync or async) with a pending state on Next; on failure focus moves to the first invalid field or an error summary, not the heading.
- CHANGE focus: on a successful step change, focus moves to the new step heading (tabIndex -1), and the heading carries "Step 2 of 5". Mobile collapses to "Step 2 of 5" plus a progress bar. Completed steps are clickable only when `clickable`; upcoming steps are never clickable, and clickable steps render as buttons.
- ADD `variant: 'dots' | 'numbered' | 'progress'`. Steps stay an `<ol>`, never tabs; `aria-current="step"` stays.
- SIGNATURE "check draws, line follows": the check stroke draws (duration.base), then the connector fills to the next node (duration.slow, ease.standard), then the next node's ring pulses once.
- Reduced motion: fade only, connector drawn, no height animation.

## Design direction for U20 Calendar:
- CHANGE "today": no `new Date()` during render or initial state; read today after mount (useEffect) and on the next midnight so server and client first frames match. Replace the local RTL hook with the shared useDirection.
- ADD overlap layout: cluster, greedy column assignment, then expand into free columns; percentage left/width with a 2px gutter. Use `+N more` in month cells opening a popover list (focus-trapped, Esc closes).
- ADD "now" line (week/day): 1px destructive-free line in primary with a dot at the start edge, updated each minute, grid scrolls to now on open. Timezone label in the time gutter.
- ADD drag to move and resize with 15-minute snapping, a ghost preview, and revert on invalid drop (`onEventChange` may return false). Every drag has a keyboard path: Enter picks up, arrows move, Shift+arrows resize, Enter drops, Esc cancels, with live-region announcements.
- ADD agenda/list view, mini-month navigator, event colours from chart-* tokens plus a text label. Roving tabindex grid; month/week slide direction follows navigation and mirrors in RTL.
- SIGNATURE "drop settles": a dropped event glides from the pointer to its snapped slot (spring.snappy) and its border brightens to ring/40 for duration.base.
- Reduced motion: no slide, drop snaps, now line static.
