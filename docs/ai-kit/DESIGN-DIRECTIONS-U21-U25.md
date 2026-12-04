# Design directions: U21–U25 (research phase 5)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U21 Tooltip:
- CHANGE delay group: one shared provider, open delay about 400ms, and once any tooltip has shown, the next opens instantly while the pointer stays within a short warm window (about 300ms after hide). Set `skipDelayDuration` separately from `delay`; today both use the same value.
- ADD WCAG 1.4.13 behaviour: hoverable (pointer can cross onto the tip, hide grace about 100ms), dismissible (Esc hides without moving focus), persistent. The tip never takes focus and is linked with aria-describedby.
- ADD `shortcut` slot (kbd chips, muted, tabular) and a rich variant (title + description, max-width about 16rem). No interactive content inside; docs point to Popover or a click-to-open toggletip.
- ADD touch: long press shows it and it stays about 1.5s after release; tap on the trigger keeps its own action. Collision-aware placement with `--origin` from the trigger side; scale 0.96 → 1 plus opacity (duration.fast, ease.enter).
- DROP tooltips that repeat the visible label; dev-only warning when the trigger text equals the tip text.
- SIGNATURE "shared glide": when moving between triggers in one group the tip glides to the new anchor (spring.snappy) instead of closing and reopening.
- Reduced motion: opacity only, no glide.

## Design direction for U22 Dialog:
- ADD `variant: 'morph'`: the surface grows out of its trigger via shared layout (spring.gentle), content fades in after the box settles (duration.base). Falls back to centre scale when the trigger is off-screen or unmounted.
- ADD nested stacking: the background dialog recedes (scale about 0.96, small lift, radius divided by the scale so corners look unchanged) and a stacked dialog paints no second backdrop. Escape closes only the top one.
- ADD `AlertDialog` preset: role alertdialog, no outside-press or corner-X dismissal, initial focus on the safe action (Cancel), optional typed confirmation that keeps the destructive button disabled until it matches. Destructive uses `destructive` token.
- CHANGE mobile drawer: drag-to-dismiss with velocity and distance thresholds (about 25% or a fast flick), backdrop fades with drag, content scroll takes priority over drag when scrolled.
- CHANGE scroll lock to compensate for scrollbar width (no layout shift); restore focus to the trigger (or the nearest live element if it is gone). Keep the title always rendered (sr-only if hidden visually).
- FIX hydration: `document.dir` is read in render; read direction after mount through the shared useDirection hook.
- SIGNATURE "trigger remembers": on close the surface shrinks back into the trigger and the trigger's ring flashes once at ring/40.
- Reduced motion: fade only, no morph, no recede.

## Design direction for U23 Dashboard Shell + Sidebar:
- ADD collapsed rail (about 56–72px) with tooltips on icons, persisted per user. Persist via cookie (SSR-readable) with a localStorage fallback so the first paint matches; ⌘\ toggles, and the shortcut is never the only way (visible toggle button).
- ADD resizable width: drag handle with pointer capture and keyboard (arrows, Home/End, Enter resets), min/max clamped, double-click resets, snap to rail below a threshold. Persist the width.
- ADD collapsible groups with animated height (duration.base), independent not accordion on desktop, remembered per user, headers in muted-foreground with 16–24px between groups. Sliding active indicator via shared layout (spring.snappy) that jumps instead of crossing collapsed groups.
- ADD slots: workspace switcher + search/⌘K trigger at the top, breadcrumb header, user menu, notification bell with count badge (text, not colour alone). Mobile off-canvas with swipe-to-close and focus trap; RTL puts the sidebar at the end edge.
- CHANGE listeners: replace the window resize handler with a ResizeObserver, and the local RTL state with useDirection.
- SIGNATURE "rail breathes": on collapse labels fade first (duration.fast), then the width settles (spring.snappy), so icons never jump.
- Reduced motion: width snaps, no label stagger, indicator jumps.

## Design direction for U24 File Upload:
- ADD paste-to-upload (when the dropzone has focus, appends) and folder drop (webkitGetAsEntry, cap on file count), keeping the always-present keyboard "Select files" button. Drop replaces in single mode, appends in multiple.
- ADD per-file states: queued, uploading, success, error, cancelled, with Retry and Cancel as real buttons named "Retry uploading <file>". One aggregate progress with role=progressbar and valuenow; announcements throttled to state changes only.
- ADD validation before upload (type, size, count) with specific messages ("File must be under 10 MB"), per-file errors in the file row and one summary in an aria-live region.
- ADD image previews via object URL with cleanup on remove, replace and unmount (already partly done), plus a compression hook (`beforeUpload`) with a pending state. `variant: 'compact'` for forms.
- ADD drag-over state: border to ring/40 and a primary/6 fill; no glow pulse loop. Drag-leave is debounced against child elements.
- SIGNATURE "check draws, row settles": on success the check stroke draws (duration.base), the progress bar collapses into the row, and the row border returns to border.
- Reduced motion: no drag glow animation, check appears, progress bar jumps.

## Design direction for U25 Date Picker:
- FIX hydration: no `new Date()` in initial state or render. Read today after mount and refresh at midnight. Replace local RTL state with useDirection.
- ADD typed input with smart parsing ("next fri", "7d", ISO, locale formats via Intl.DateTimeFormat parts), invalid text keeps the typed value with an inline error; Enter commits, Esc reverts. Placeholder shows the locale format.
- ADD range: dual-month on desktop, single month on small containers; hover preview band before the end is chosen; presets rail with active state and each preset's resolved dates shown; selection persists when the popover reopens.
- ADD `compare` (previous period or same period last year) with a text line under the field and a second muted band; `disabledDates` function; week numbers option; optional time picker.
- CHANGE keyboard: full grid (arrows, Home/End, PageUp/PageDown months, Shift+PageUp/Down years), roving tabindex, focus trap in the popover, focus returns to the field on close; month slide follows direction and mirrors in RTL.
- SIGNATURE "band settles": when the end date is chosen, the range band closes over the hover preview with a short fill (duration.fast) and the end cell scales 1 → 1.06 → 1 (spring.snappy).
- Reduced motion: no month slide, band appears instantly.
