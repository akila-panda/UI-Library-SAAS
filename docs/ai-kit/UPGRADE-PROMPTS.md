# Upgrade Prompts: Quality and Premium Pass (items 1–37)

Run this pass **before** building any new items from the Magic UI and Motion Primitives gap
analyses. Inputs: the current code (upload `codebase.zip`), `PROMPT.md` Part A rules, and the two
gap-analysis reports, which are used only as **feature ideas**. Never copy their code, markup or
visuals.

**How to use:** in a chat, paste **Prompt 0** once, then build **U0** (shared hooks). After that,
paste one **U-prompt** per message. Each returns only the changed files, plus the self-check.

---

## Prompt 0: Upgrade rules (paste first, every chat)

```
You are upgrading existing components in our animated React UI library (codebase attached) to a premium, best-in-class standard. Rules from ai-kit/PROMPT.md Part A still apply in full (tokens only, reduced motion, RTL, a11y, perf, originality).

Upgrade rules:
1. Backward compatible. Keep every existing prop name and default. Only add props (optional) or fix bugs. If a breaking change is truly better, stop and ask.
2. Read the current file first. Fix real defects before adding features: hydration mismatches (Math.random/Date in render), missing cleanup, layout shift, focus loss, missing aria, hard-coded values, animating non-composited properties.
3. Shared conventions on every animated component, where relevant: `className`, `as`, `delay`, `duration` (token default), `trigger` (play when true), `once`, `onAnimationStart`, `onAnimationComplete`, `pauseOnHover`, `reverse`. Same names everywhere.
4. Use the shared hooks from `@/lib/hooks` (built in U0): `useInView`, `usePageVisible`, `usePrefersReducedMotion`, `useFinePointer`, `useSeededRandom`, `useResizeObserver`. Do not re-implement them inside components.
5. Premium feel = restraint + detail: correct easing tokens, no jank at 60fps on a mid-range phone, crisp 1px hairlines, subtle depth, perfect dark AND light mode, polished empty/loading/error states, nothing pops on first paint (no FOUC/CLS).
6. Touch parity: every hover effect has a tap/focus equivalent or a clean static fallback.
7. Update demo.tsx to show the new features (2–4 realistic variants), update the docs .mdx (props table, examples, a11y, performance cost: low/med/high), and add tests for each new behaviour.
8. Output: only changed/new files, full contents, each with its path. Then the 5-line self-check and a 3-bullet changelog.
```

---

## U0: Shared hooks library (build first)

```
Create `packages/react/src/lib/hooks.ts` (registry item `hooks`, type registry:lib, target `lib/hooks.ts`) exporting:
- useInView(ref, { once?, rootMargin?, amount? }): one shared IntersectionObserver per options key.
- usePageVisible(): false when document.hidden.
- useActive(ref): inView && pageVisible. Every loop/canvas/raf component pauses with this.
- usePrefersReducedMotion(): wraps Motion's useReducedMotion, SSR-safe (false on server).
- useFinePointer(): matchMedia('(hover: hover) and (pointer: fine)'), live-updating.
- useSeededRandom(seed): deterministic PRNG (mulberry32) for SSR-safe randomness.
- useResizeObserver(ref): { width, height }, rAF-throttled.
- useDirection(ref): 'ltr' | 'rtl' from the closest [dir].
Add the registry entry with registryDependencies ["utils"]. Then refactor magnetic-button to use useFinePointer as the reference migration. Include a Playwright test page that exercises useActive pausing (scroll away → raf stops).
```

---

## Landing components

**U1: Bento Grid** (`landing/bento-grid`)
```
Upgrade Bento Grid. Add: container-query layout (@container) instead of viewport breakpoints; a `background` slot that only animates while hovered/in view (via useActive); a shared pointer spotlight across the whole grid (one light that glides between cards, opt-in `spotlight` prop); keyboard-visible CTA (CTA shows on focus-within, not only hover); `featured` card style with a token-based gradient hairline; reduced-motion = static cards. Demo: SaaS feature bento with live mini visuals (number ticker, animated list placeholder, dot pattern) inside cells.
```

**U2: Magnetic Button** (`landing/magnetic-button`)
```
Upgrade Magnetic Button. Add a generic `Magnetic` wrapper export (any child) alongside the button; props `intensity` (alias of strength), `range` (alias of radius), `actionArea: 'self' | 'parent' | 'global'`; stable hit area (the visual moves, not the target); subtle inner highlight that follows the cursor; press state (scale 0.97, spring.snappy); loading state with spinner and aria-busy. Keep existing props working.
```

**U3: Aurora Background** (`landing/aurora-background`)
```
Upgrade Aurora Background. Add `variant: 'aurora' | 'rays' | 'mesh'` (rays = soft volumetric light beams from the top; mesh = slow gradient-mesh drift), `interactive` (aurora leans slightly toward the pointer, fine pointers only), optional `grain` overlay (tiny SVG noise, prevents gradient banding), `mask` presets (radial/top/bottom fade). Pause with useActive. Tune light-mode opacity so it never looks washed out. Pair-ready with a future Aurora Text.
```

**U4: Flip Words** (`landing/flip-words`)
```
Upgrade Flip Words. Add `trigger`, `onIndexChange`, `pauseOnHover`, `pauseWhenHidden` (useActive), reserved width mode `width: 'auto' | 'max'` ('max' measures the longest word once, so there is zero layout shift), new animations `'morph'` (shared letters glide via layout animation) and `'typewriter'` (delete + retype with caret). Children may be ReactNodes, not only strings. Keep aria-live correct (announce only the settled word).
```

**U5: Number Ticker** (`landing/number-ticker`)
```
Upgrade Number Ticker. Animate on value CHANGE as well as first view (live metrics); add `variant: 'count' | 'odometer'` (odometer = per-digit vertical slide, each digit independent); `format` (Intl.NumberFormat options: currency, percent, compact "1.2k"); `direction: 'up' | 'down'`; `flash` (brief token-coloured tint: chart green-ish up, destructive down); negative numbers; tabular-nums; aria-live only on settle. Reduced motion = jump to value.
```

**U6: Wavy Background** (`landing/wavy-background`)
```
Upgrade Wavy Background. Use useActive + DPR cap; adaptive quality (fewer waves and lower fps when the frame budget is missed); `interactive` (waves react softly to pointer and scroll velocity); `palette` from theme tokens by default, re-read on theme change; static SVG fallback when canvas is unavailable; seeded noise so the first frame is identical on server and client.
```

**U7: Marquee** (`landing/marquee`)
```
Upgrade Marquee. Add `durationOnHover` (slow down instead of stopping), `rows` (2–3 rows, alternating direction), `velocity` mode (speed follows scroll velocity, capped), `draggable` (drag to scrub, inertia), `gap`, auto-measured seamless loop (no visible seam at any width), visible pause button when content is interactive or runs > 5 s (WCAG 2.2.2). RTL flips direction. Reduced motion = static wrapped row.
```

**U8: Gradient Text** (`landing/gradient-text`)
```
Upgrade Gradient Text. Add `variant: 'flow' | 'shimmer' | 'aurora'` (shimmer = a single light sweep for announcement pills; aurora = soft multi-stop drift), `trigger: 'always' | 'hover' | 'inView'`, `pill` wrapper option (badge with gradient hairline border + arrow), solid fallback colour, and a contrast check note in docs. Keep the background-position exception scoped to text only.
```

**U9: Confetti** (`landing/confetti`)
```
Upgrade Confetti. Add presets `burst | cannons | fireworks | stars | emoji`, `origin: 'element'` from the triggering element's rect, `ConfettiButton` with success morph (label → check), theme-token colours by default, global particle cap and cleanup on unmount, `respectReducedMotion` (default true: no particles, show a subtle check pulse instead).
```

**U10: Border Beam** (`landing/border-beam`)
```
Upgrade Border Beam. Add `variant: 'beam' | 'shine' | 'trail'` (shine = rotating conic gradient border via @property angle; trail = short comet with fading tail), `beams` (1–2, opposite phase), `trigger: 'always' | 'hover' | 'focus'`, `onAnimationComplete` for single runs, pause with useActive. Must follow any border-radius exactly. Reduced motion = static gradient hairline.
```

**U11: Floating Navbar** (`landing/floating-navbar`)
```
Upgrade Floating Navbar. Add a sliding active pill that glides between items (shared layout), scroll-spy for in-page anchors, `variant: 'pill' | 'dock'` (dock = icon bar with gentle magnification on fine pointers, labels on focus), compact mode after scrolling (shrinks + blurs background), mobile sheet with staggered links and focus trap, safe-area padding, optional theme toggle slot. aria-current stays correct.
```

**U12: Timeline** (`landing/timeline`)
```
Upgrade Timeline. Use CSS scroll-driven animation for the progress line (Motion fallback), add an active-item highlight that follows scroll, `variant: 'default' | 'changelog' | 'steps'` (changelog = version badge + date + tags; steps = numbered process), media slot per item (image/video with lazy load), sticky date column on desktop. Reduced motion = fully drawn line, no item motion.
```

**U13: Sparkles** (`landing/sparkles`)
```
Upgrade Sparkles. Seeded positions (no hydration mismatch), `mode: 'background' | 'text' | 'cursor'` (cursor = brief sparkle trail on fine pointers only), particle cap scaled by area and DPR, twinkle via opacity/scale only, token colours, useActive pausing. Text mode keeps the real text accessible and unwrapped.
```

**U14: Dot Pattern** (`landing/dot-pattern`)
```
Upgrade Dot Pattern. Add patterns `'hex' | 'diagonal-stripes'`, `interactive` (dots near the pointer scale/brighten; fine pointers only, rAF-throttled), `animated` grid cells that fade in and out (seeded), `highlight` cells prop for static emphasis, mask presets (radial, top, bottom, edges). Stays SVG and SSR-safe; no JS unless interactive/animated.
```

**U15: Animated Beam** (`landing/animated-beam`)
```
Upgrade Animated Beam. Add `bidirectional`, `pulse` (a travelling packet with a soft glow), `label` along the path, many-to-one hub helper `<BeamHub center nodes />` that lays out nodes and beams responsively, ResizeObserver + scroll recompute, useActive pausing. Reduced motion = static gradient path. Demo: integrations hub with 6 nodes.
```

## Dashboard components

**U16: Data Table** (`dashboard/data-table`)
```
Upgrade Data Table. Add a floating bulk-actions toolbar that animates in when rows are selected (count, actions, clear), column resizing and pinning, density toggle, saved views (column visibility + sort state as a serialisable object), row expansion slot, inline cell editing hook, keyboard grid navigation (arrows, Home/End, Space to select), virtualisation hint for 1k+ rows, skeleton that matches column widths, and polished empty/error states (uses Empty State). Animate only row enter/exit and sort indicators.
```

**U17: Charts** (`dashboard/charts`)
```
Upgrade Charts. Add premium tooltip (follows the cursor, shows series swatches, formatted values, compares to previous period), crosshair, gradient area fills from chart tokens, `comparison` series (dashed previous period), legend toggling with animated series hide/show, responsive tick density, loading skeleton and empty state, `Sparkline` and `Donut` center-label slots. Hidden data table for screen readers stays in sync.
```

**U18: Pagination** (`dashboard/pagination`)
```
Upgrade Pagination. Add page-size selector, "Showing 21–40 of 1,234" summary (Intl formatted), jump-to-page input, `variant: 'cursor'` (prev/next only for API cursors), keyboard shortcuts (←/→ when the table has focus), a sliding active indicator that never overlaps neighbours, and compact mobile layout. RTL arrows flip.
```

**U19: Stepper** (`dashboard/stepper`)
```
Upgrade Stepper. Add a `StepperContent` with direction-aware transitions between steps (forward slides one way, back the other), height animation (no jumps), per-step `status: 'complete' | 'current' | 'upcoming' | 'error' | 'optional'`, validation hook (`canProceed`), focus moves to the step heading on change, `variant: 'dots' | 'numbered' | 'progress'`. Mobile collapses to "Step 2 of 5" + progress bar.
```

**U20: Calendar** (`dashboard/calendar`)
```
Upgrade Calendar. Add drag to move/resize events (with keyboard alternatives), "now" line in week/day view, overlapping event layout, "+3 more" popover in month view, mini-month navigator, agenda/list view, timezone label, event colour from chart tokens, roving tabindex grid. Month/week transitions direction-aware.
```

**U21: Tooltip** (`dashboard/tooltip`)
```
Upgrade Tooltip. Add a shared TooltipProvider delay group (moving between triggers shows the next tooltip instantly), `shortcut` slot (renders kbd chips), rich content variant with title + description, collision-aware placement, origin-aware scale from the trigger side, touch: long-press to show. Never put interactive content inside; docs point to Popover for that.
```

**U22: Dialog** (`dashboard/dialog`)
```
Upgrade Dialog. Add `variant: 'morph'` (dialog morphs out of its trigger via shared layout; trigger can be a card/image), nested dialog stacking (background dialog scales back slightly), `AlertDialog` preset (destructive confirm with typed confirmation option), drag-to-dismiss on the mobile drawer, scroll lock without layout shift, focus restore. Reduced motion = fade only.
```

**U23: Dashboard Shell + Sidebar** (`dashboard/shell`)
```
Upgrade Shell. Add a sliding active indicator in the nav (shared layout), collapsible groups (animated height), command-palette slot (⌘K), workspace switcher slot, persisted collapsed state, resizable sidebar width (drag handle with keyboard support), breadcrumb header, user menu, notification bell slot with badge, and mobile off-canvas with swipe-to-close. RTL places the sidebar on the right.
```

**U24: File Upload** (`dashboard/file-upload`)
```
Upgrade File Upload. Add paste-to-upload and folder drop, image previews with object-URL cleanup, per-file states (queued, uploading, success, error, retry, cancel), aggregate progress, client-side image compression hook, validation messages announced via aria-live, `variant: 'compact'` for forms, and a satisfying success check that draws in. Reduced motion = no glow pulse.
```

**U25: Date Picker** (`dashboard/date-picker`)
```
Upgrade Date Picker. Add a typed-input field with smart parsing ("next fri", "2025-03-01", locale formats), dual-month range view on desktop, hover preview of the range, presets with active state, time picker option, `compare` range (previous period) for analytics, disabled-dates function, week numbers option. Keyboard: full grid navigation, PageUp/PageDown months.
```

**U26: Toast** (`dashboard/toast`)
```
Upgrade Toast. Add an action+undo pattern, `progress` (countdown bar that pauses on hover/focus), promise toasts that morph loading → success/error in place, rich toast with avatar/title/description, stacked expand-on-hover with smooth layout, swipe-to-dismiss direction by position, and icons per type with token colours. Announce via the correct aria-live politeness per type.
```

**U27: Empty State** (`dashboard/empty-state`)
```
Upgrade Empty State. Add a set of original token-coloured SVG illustrations (search, inbox, data, error, offline, first-run) that animate once on mount, `variant: 'inline'` for table bodies, a `tips` list slot, secondary link action, and a `compact` size for cards. Illustrations must be original, lightweight (< 4 KB each) and themeable.
```

**U28: Stat / KPI Card** (`dashboard/stat-card`)
```
Upgrade Stat Card. Use the upgraded Number Ticker (animate on change, compact format), add `comparison` text ("vs last month"), `target` progress (mini bar or ring), sparkline with hover value, `loading` skeleton, `variant: 'default' | 'compact' | 'hero'`, clickable card (link) with focus ring, and trend colours from tokens with icons (never colour alone).
```

**U29: Progress** (`dashboard/progress`)
```
Upgrade Progress. Add `variant: 'ring' | 'gauge' | 'segmented' | 'activity-rings'` alongside bar/circle/steps, gradient stroke option from tokens, centre label slot (Number Ticker), buffer value (video-style), `ScrollProgress` export (page or container, CSS scroll-driven first), indeterminate shimmer that pauses when hidden. role=progressbar with aria values everywhere.
```

**U30: Combobox / Multi-select** (`dashboard/combobox`)
```
Upgrade Combobox. Add virtualised list for 1k+ options, async loading/empty/error states, recent selections group, "select all in group", keyboard chip removal (Backspace), chip overflow "+N" with popover, highlighted match text, creatable with validation, and a `tags` mode (free text tokens). Chips animate add/remove with layout; reduced motion = instant.
```

## Sections

**U31: Hero A: Centered** (`sections/hero-centered`)
```
Upgrade Hero Centered. Add an announcement pill (Gradient Text shimmer variant), headline that reveals per word on load (no CLS, LCP text visible immediately under reduced motion), social-proof row (avatar stack + rating), dual CTA (Magnetic primary), optional product screenshot frame below with a soft glow, background options aurora | dots | rays. Every string via props.
```

**U32: Hero B: Split + Visual** (`sections/hero-split`)
```
Upgrade Hero Split. Add a browser-frame wrapper for the visual (original design, light/dark chrome), subtle tilt toward the pointer (fine pointers only), floating stat chips that enter staggered, logo strip under CTAs, mobile order control (visual first or text first). Dashboard mock variant uses our Stat Card + Charts components.
```

**U33: Hero C: Product Demo** (`sections/hero-demo`)
```
Upgrade Hero Demo. Video variant: poster + play button that opens a dialog with lazy-loaded video (MP4/YouTube/Loom), never autoplay with sound; chapter markers option. 3D tilt variant: layered parallax depth with a glare sweep. Add a device-frame option (laptop/phone, original designs). Logos marquee under the demo.
```

**U34: Pricing** (`sections/pricing`)
```
Upgrade Pricing. Monthly/yearly toggle with sliding thumb and "save 20%" badge; prices animate as odometer digits; featured tier with Border Beam shine variant; feature lists with tooltip explanations; currency selector (Intl); regional/PPP note slot; per-seat slider option; FAQ link and money-back note; comparison table collapses into accordions on mobile.
```

**U35: Testimonials** (`sections/testimonials`)
```
Upgrade Testimonials. Add `variant: 'masonry' | 'marquee' | 'spotlight'` (spotlight = one large quote with author switcher), verified badge and source icon (generic: X, LinkedIn, G2, Product Hunt), star rating, "read more" expand for long quotes, two-row opposing marquee with pause control, avatar fallback initials. Content from props/JSON only.
```

**U36: Features** (`sections/features`)
```
Upgrade Features. Add `variant: 'tabs'` (tabbed screenshots with sliding indicator and direction-aware panel transitions), `'sticky-story'` (left text steps highlight while the right visual changes on scroll), icon grid with hover spotlight, and bento variant using the upgraded Bento Grid. Each feature can carry a link and a badge ("New").
```

**U37: FAQ** (`sections/faq`)
```
Upgrade FAQ. Add `type: 'single' | 'multiple'` expand, search filter with highlighted matches, category tabs, deep links (#question-slug opens and scrolls to it), plus→minus icon morph, "Still have questions?" contact card slot, and FAQPage JSON-LD output option. Height animation smooth, reduced motion = instant.
```

---

## After the upgrade pass

Then build the new items from the gap analyses. My recommended first group, which unblocks
sections 38–50 and the Pro blocks:
Reveal / Reveal Group (Blur Fade + In View + Animated Group merged), Text Animate (merged with Text
Effect), Animated Background (sliding highlight + tabs), Transition Panel, Accordion/Disclosure,
Device Mocks (browser, phone), Avatar Circles, Animated List, Spotlight Card, Shimmer/Rainbow
Button (one component, two variants), Orbiting Circles, Globe, Terminal, Sliding Number (now
covered by Number Ticker odometer), Scroll Progress (now covered by Progress), Carousel, Image
Comparison, Theme Toggler.
