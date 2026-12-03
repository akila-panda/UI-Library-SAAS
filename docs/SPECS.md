# Component Specs — Batch 1

All components must meet the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. All accept `className`.

---

## 1. Bento Grid — `landing/bento-grid`
Responsive grid of feature cards with mixed sizes.

**Parts:** `BentoGrid`, `BentoCard`

| Prop (BentoCard) | Type | Default |
|---|---|---|
| title | string | — |
| description | string | — |
| icon | ReactNode | — |
| background | ReactNode | — |
| href | string | — |
| cta | string | "Learn more" |
| colSpan | 1 \| 2 \| 3 | 1 |
| rowSpan | 1 \| 2 | 1 |

**Animation:** cards fade/slide in on scroll (`stagger.base`, `distance.reveal`, `spring.gentle`); on hover the card lifts, the background scales 1.03, and the CTA slides in.
**Layout:** 1 column on mobile, 2 on tablet, 3 on desktop.
**A11y:** a card with `href` renders as a link; focus ring visible.
**Variants:** `default`, `glass`, `outline`.

---

## 2. Magnetic Button — `landing/magnetic-button`
Button that pulls toward the cursor.

| Prop | Type | Default |
|---|---|---|
| strength | number (0–1) | 0.3 |
| radius | number (px) | 120 |
| asChild | boolean | false |
| variant | "solid" \| "outline" \| "ghost" | "solid" |
| size | "sm" \| "md" \| "lg" | "md" |

**Animation:** spring toward the pointer offset × strength; snaps back on leave (`spring.gentle`). Inner label moves at 0.5× for depth.
**Touch / reduced motion:** effect disabled, behaves as a normal button.
**A11y:** native `<button>`; keyboard behaves normally.

---

## 3. Aurora Background — `landing/aurora-background`
Animated, soft gradient light behind content.

| Prop | Type | Default |
|---|---|---|
| colors | string[] | brand palette (3–5) |
| speed | number (s per loop) | 20 |
| softness | number (0–1, gradient falloff) | 0.6 |
| intensity | number (0–1) | 0.5 |
| children | ReactNode | — |

**Implementation:** CSS only: soft radial-gradient layers (no `filter: blur`) moved with `transform` keyframes; no JS loop. Pauses when off-screen/hidden.
**Reduced motion:** static gradient.
**Dark/light:** opacity tuned per theme.

---

## 4. Flip Words — `landing/flip-words`
Rotates through words inside a heading.

| Prop | Type | Default |
|---|---|---|
| words | string[] | — |
| interval | number (ms) | 2500 |
| animation | "flip" \| "fade" \| "blur" \| "slide" | "flip" |
| highlightClassName | string | — |

**Animation:** exit up and blur out, enter from below letter by letter (stagger 0.03s). Container width animates to fit each word.
**A11y:** `aria-live="polite"`; screen readers get the full list once, not every rotation.
**RTL/CJK:** animate by word instead of by letter for Arabic/Japanese.
**Reduced motion:** instant swap.

---

## 5. Number Ticker — `landing/number-ticker`
Counts up to a value when scrolled into view.

| Prop | Type | Default |
|---|---|---|
| value | number | — |
| from | number | 0 |
| duration | number (s) | 2 |
| decimals | number | 0 |
| prefix / suffix | string | "" |
| locale | string | browser |
| once | boolean | true |

**Animation:** count eased with `ease.enter`, triggered by IntersectionObserver.
**Formatting:** `Intl.NumberFormat(locale)` (handles regional digits and separators).
**A11y:** final value in `aria-label`; tabular-nums so the width stays stable.
**Reduced motion:** shows the final value immediately.

---

# Batch 2

## 6. Wavy Background — `landing/wavy-background`
Layered animated waves behind content.

| Prop | Type | Default |
|---|---|---|
| colors | string[] | brand palette |
| waveCount | number | 5 |
| speed | "slow" \| "fast" | "slow" |
| amplitude | number | 1 |
| blur | number (px, max 8) | 8 |
| children | ReactNode | — |

**Implementation:** canvas + simplex noise; pauses when off-screen or the tab is hidden; DPR capped at 2.
**Reduced motion:** a single static frame.

---

## 7. Marquee — `landing/marquee`
Infinite horizontal/vertical scroll (logos, testimonials).

| Prop | Type | Default |
|---|---|---|
| direction | "left" \| "right" \| "up" \| "down" | "left" |
| speed | number (s per loop) | 40 |
| pauseOnHover | boolean | true |
| repeat | number | 4 |
| fade | boolean (edge mask) | true |

**Implementation:** CSS transform keyframes on duplicated content.
**RTL:** default direction flips automatically.
**A11y:** duplicated items are `aria-hidden`; a pause button appears when content is interactive.
**Reduced motion:** static, scrollable row.

---

## 8. Gradient Text — `landing/gradient-text`
Animated gradient fill on text.

| Prop | Type | Default |
|---|---|---|
| colors | string[] | brand palette |
| animate | boolean | true |
| speed | number (s) | 8 |
| as | "span" \| "h1"–"h6" \| "p" | "span" |

**Implementation:** `background-clip: text` + `background-position` keyframes (allowed exception: text-sized area, see DEV.md), with a solid-color fallback where unsupported.
**A11y:** check contrast against the darkest gradient stop.

---

## 9. Confetti — `landing/confetti`
Celebration burst (signup, purchase, CTA click).

**API:** `<Confetti />` component + `confetti()` function.

| Option | Type | Default |
|---|---|---|
| particleCount | number | 100 |
| spread | number (deg) | 70 |
| origin | {x, y} \| "element" | center |
| colors | string[] | brand palette |
| shapes | "square" \| "circle" \| "star" \| "emoji" | "square" |

**Implementation:** wrap `canvas-confetti` (MIT, tiny), with a ConfettiButton preset included.
**Reduced motion:** disabled.

---

## 10. Border Beam — `landing/border-beam`
A light beam that travels around a card's border.

| Prop | Type | Default |
|---|---|---|
| size | number (px) | 200 |
| duration | number (s) | 8 |
| colorFrom / colorTo | string | brand accent |
| borderWidth | number (px) | 1.5 |
| delay | number (s) | 0 |
| reverse | boolean | false |

**Implementation:** CSS `offset-path` / mask on a pseudo-element; the parent needs `relative` + border-radius.
**Reduced motion:** static gradient border.

---

## 11. Floating Navbar — `landing/floating-navbar`
Pill navbar that hides on scroll down and reappears on scroll up.

| Prop | Type | Default |
|---|---|---|
| items | {label, href, icon?}[] | — |
| logo | ReactNode | — |
| cta | ReactNode | — |
| hideOnScroll | boolean | true |
| activeIndicator | "pill" \| "underline" | "pill" |

**Mobile:** collapses to a menu button with an animated sheet.
**A11y:** `<nav>`, `aria-current` on the active link, focus trap in the mobile menu, Esc closes it.
**RTL:** mirrored layout.

---

## 12. Timeline — `landing/timeline`
Vertical timeline whose progress line fills on scroll.

| Prop | Type | Default |
|---|---|---|
| items | {date, title, content: ReactNode}[] | — |
| align | "left" \| "alternate" | "left" |
| sticky | boolean (sticky dates) | true |

**Animation:** line height follows scroll progress; items fade in.
**Mobile:** always single column.
**A11y:** semantic `<ol>`.
**Reduced motion:** line drawn fully.

---

## 13. Sparkles — `landing/sparkles`
Twinkling particles around text or as a background.

| Prop | Type | Default |
|---|---|---|
| density | number | 80 |
| color | string | "#fff" |
| minSize / maxSize | number | 0.4 / 1.4 |
| speed | number | 1 |
| mode | "text" \| "background" | "background" |

**Implementation:** lightweight canvas (no tsParticles dependency); pauses off-screen.
**Reduced motion:** static dots.

---

## 14. Dot Pattern — `landing/dot-pattern`
SVG dot (or grid) pattern background.

| Prop | Type | Default |
|---|---|---|
| pattern | "dots" \| "grid" \| "cross" | "dots" |
| gap | number (px) | 16 |
| size | number (px) | 1 |
| fade | "none" \| "radial" \| "top" \| "bottom" | "radial" |
| glow | boolean (animated highlights) | false |

**Implementation:** SVG `<pattern>`, mask for the fade. No JS unless `glow` is on.

---

## 15. Animated Beam — `landing/animated-beam`
Animated light beam connecting two elements (integration diagrams).

| Prop | Type | Default |
|---|---|---|
| containerRef / fromRef / toRef | RefObject | — |
| curvature | number | 0 |
| duration | number (s) | 3 |
| gradientStart / gradientStop | string | brand accent |
| reverse | boolean | false |
| dotted | boolean | false |

**Implementation:** SVG path computed from element positions; recomputed with ResizeObserver.
**Preset:** an "integrations hub" example (center logo + 6 nodes).
**Reduced motion:** static path.

---

# Batch 3 — Dashboard

**Foundations:** Radix UI primitives (a11y), TanStack Table, Recharts, date-fns. Our edge: motion polish + RTL + dark mode on top of these.

## 16. Data Table — `dashboard/data-table`
| Prop | Type | Default |
|---|---|---|
| columns / data | TanStack defs / T[] | — |
| sorting, filtering, pagination | boolean | true |
| rowSelection | boolean | false |
| columnVisibility | boolean | true |
| density | "compact" \| "default" | "default" |
| emptyState / loading | ReactNode / boolean | — |

**Motion:** row enter/exit, a sort-arrow flip, a skeleton while loading.
**Extras:** sticky header, CSV export, server-side mode.
**A11y:** `aria-sort`, keyboard row navigation.

## 17. Charts — `dashboard/charts`
Area, Bar, Line, Donut, Sparkline.

| Prop | Type | Default |
|---|---|---|
| data | object[] | — |
| index / categories | string / string[] | — |
| colors | string[] | chart palette |
| showLegend / showGrid / showTooltip | boolean | true |
| valueFormatter | (n) => string | Intl |

**Motion:** draw-in on view. **A11y:** hidden data table fallback.

## 18. Pagination — `dashboard/pagination`
| Prop | Type | Default |
|---|---|---|
| page / totalPages | number | — |
| onPageChange | fn | — |
| siblings | number | 1 |
| variant | "numbers" \| "simple" \| "load-more" | "numbers" |

**Motion:** sliding active indicator. **RTL:** arrows flip.

## 19. Stepper — `dashboard/stepper`
| Prop | Type | Default |
|---|---|---|
| steps | {title, description?, icon?}[] | — |
| current | number | 0 |
| orientation | "horizontal" \| "vertical" | "horizontal" |
| clickable | boolean | false |

**Motion:** connector fills, check icon draws in.
**A11y:** `aria-current="step"`.

## 20. Calendar — `dashboard/calendar`
Month/week views with events.

| Prop | Type | Default |
|---|---|---|
| events | {id, title, start, end, color?}[] | — |
| view | "month" \| "week" \| "day" | "month" |
| onEventClick / onDateClick | fn | — |
| locale / weekStartsOn | string / 0–6 | browser |

**Motion:** month slide transition. **Regional:** locale-aware week start and names.

## 21. Tooltip — `dashboard/tooltip`
Radix Tooltip with props `side`, `delay`, `variant` ("default" \| "inverse"), `arrow`.
**Motion:** scale + fade from the trigger side.

## 22. Modal / Dialog — `dashboard/dialog`
Radix Dialog with props `size` (sm–xl, full), `variant` ("center" \| "sheet" \| "drawer").
**Motion:** scale-in (center), slide (sheet/drawer); mobile turns into a bottom drawer.
**A11y:** focus trap, Esc closes it, return focus.

## 23. Dashboard Shell + Sidebar — `dashboard/shell`
| Prop | Type | Default |
|---|---|---|
| nav | {label, href, icon, badge?, children?}[] | — |
| collapsible | boolean | true |
| header / user | ReactNode | — |

**Motion:** sidebar collapses to icons; animated active indicator.
**Mobile:** off-canvas. **RTL:** sidebar on the right.

## 24. File Upload — `dashboard/file-upload`
| Prop | Type | Default |
|---|---|---|
| accept / maxSize / maxFiles | string / bytes / number | — |
| multiple | boolean | true |
| onUpload | (files) => Promise | — |
| variant | "dropzone" \| "button" \| "avatar" | "dropzone" |

**Motion:** drag-over glow, per-file progress bars, success check.
**A11y:** keyboard-openable input, errors announced.

## 25. Date Picker — `dashboard/date-picker`
Modes `single` / `range` / `multiple`; props `presets` (e.g. "Last 7 days"), `minDate`, `maxDate`, `locale`.
**Motion:** popover scale-in, month slide.

## 26. Toast — `dashboard/toast`
`toast()` API: types `success` / `error` / `loading` / `promise`; props `position`, `duration`, `action`.
**Implementation:** wrap Sonner (MIT) with our styling. **Motion:** stacked, swipe to dismiss.

## 27. Empty State — `dashboard/empty-state`
(Replaces Chat UI: shadcn AI Elements already covers basic chat for free.)

| Prop | Type | Default |
|---|---|---|
| title / description | string | — |
| icon / illustration | ReactNode | — |
| action / secondaryAction | ReactNode | — |
| variant | "default" \| "search" \| "error" \| "first-run" | "default" |
| size | "sm" \| "md" \| "lg" | "md" |

**Motion:** illustration animates once on mount ("Empty Bloom"); no loops.
**A11y:** heading level configurable; action is the first focusable element.

## 27b. Tool-call Card — `agent/tool-call` (post-launch, AI Agent UI kit)
Status card for an agent's tool call.

| Prop | Type | Default |
|---|---|---|
| name | string | — |
| status | "pending" \| "running" \| "success" \| "error" \| "needs-approval" | "pending" |
| input / output | object \| ReactNode | — |
| onApprove / onReject | fn | — |
| collapsible | boolean | true |

**Motion:** state transitions with spring.snappy; a shimmer while running.
**Fits:** AG-UI-style generative UI (serialisable props).

## 28. Stat / KPI Card — `dashboard/stat-card`
| Prop | Type | Default |
|---|---|---|
| label / value | string / number | — |
| change | number (%) | — |
| trend | "up" \| "down" \| "auto" | "auto" |
| sparkline | number[] | — |
| icon | ReactNode | — |

**Motion:** value uses Number Ticker; sparkline draws in.

## 29. Progress — `dashboard/progress`
Variants `bar` / `circle` / `steps`; props `value`, `max`, `showLabel`, `indeterminate`, `color`.
**Motion:** spring fill. **A11y:** `role="progressbar"` + aria values.

## 30. Combobox / Multi-select — `dashboard/combobox`
| Prop | Type | Default |
|---|---|---|
| options | {label, value, group?, icon?}[] | — |
| multiple | boolean | false |
| searchable / creatable | boolean | true / false |
| async | (query) => Promise | — |
| maxDisplay (chips) | number | 3 |

**Motion:** chip add/remove, list stagger.
**A11y:** ARIA combobox pattern (Radix Popover + cmdk).

---

# Batch 4 — 20 Free Pro-level Sections

Sections are composed from components 1–30. Each section ships in **2 variants**, is fully responsive, and takes content via props (no hard-coded copy).

| # | Section | Path | Variants | Uses |
|---|---|---|---|---|
| 31 | Hero A — Centered | `sections/hero-centered` | aurora / dots bg | Aurora, Flip Words, Magnetic Button |
| 32 | Hero B — Split + Visual | `sections/hero-split` | image / dashboard mock | Border Beam, Gradient Text |
| 33 | Hero C — Product Demo | `sections/hero-demo` | video / 3D tilt | Sparkles, Marquee (logos) |
| 34 | Pricing | `sections/pricing` | 3-tier / 2-tier + comparison | Monthly/yearly toggle, Border Beam on the featured tier, Number Ticker prices |
| 35 | Testimonials Wall | `sections/testimonials` | masonry / marquee | Marquee, cards with avatar + rating |
| 36 | Features | `sections/features` | bento / icon grid | Bento Grid |
| 37 | FAQ | `sections/faq` | accordion / 2-column | Radix Accordion, animated height |
| 38 | CTA | `sections/cta` | banner / card | Wavy or Dot bg, Magnetic Button |
| 39 | Logo Cloud | `sections/logo-cloud` | grid / marquee | Marquee, grayscale→color hover |
| 40 | Footer | `sections/footer` | 4-column / minimal | Newsletter input, socials, locale switcher |
| 41 | Stats | `sections/stats` | row / cards | Number Ticker, Stat Card |
| 42 | Comparison Table | `sections/comparison` | us-vs-them / plan matrix | check/cross icons, sticky header |
| 43 | Newsletter / Waitlist | `sections/waitlist` | inline / full-page | Confetti on submit, a counter |
| 44 | Login + Signup | `pages/auth` | card / split screen | form validation, OAuth buttons, password strength |
| 45 | Contact Form | `sections/contact` | form + map / form + info | validation, Toast on submit |
| 46 | Settings Page | `pages/settings` | tabs / sidebar | Shell, forms, File Upload (avatar), Dialog (delete) |
| 47 | Dashboard Overview | `pages/dashboard` | analytics / SaaS admin | Shell, Stat Cards, Charts, Data Table |
| 48 | Changelog | `pages/changelog` | timeline / cards | Timeline, version badges |
| 49 | 404 / Error | `pages/error` | 404 / 500 | Sparkles or Dot bg, Gradient Text |
| 50 | Team | `sections/team` | grid / carousel | hover reveal socials, Marquee |

**Forms (44, 45, 46, 43):** react-hook-form + zod. Submit handlers are props; no backend is bundled.
**Section docs:** full-page preview, copy-all, a "components used" list linking to each component.

---

## Shared Deliverables Per Component
- React + TSX source
- Docs page: preview, install, props, 2+ examples
- Registry JSON entry
- Playwright smoke test (reduced motion + mobile viewport)
