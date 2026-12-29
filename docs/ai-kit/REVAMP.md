# Component revamp checklist

Every component gets the "family" treatment the Magnetic Button got: one core primitive, many skins, every state animated, ready-made collections, and full docs.
High-priority families first. The deadline moves to fit the work. References: `REFERENCES.md`.

Legend: `[x]` done · `[~]` in progress · `[ ]` not started

---

## Per-family workflow (repeat for each)

- [ ] **1. Study**: read the matching pages on Animate UI, Cult UI, UI Peak, Magic UI, Aceternity, Motion Primitives (text only). Note features, variants, states, timings, reduced-motion rules. Add notes to `REFERENCES.md`.
- [ ] **2. Plan**: union of features + 1–2 ideas nobody has. List the core primitive, skins, states, collections.
- [ ] **3. Core primitive**: skins, sizes, shapes, controlled/uncontrolled, `asChild`, tempo-aware (`pace`), tap/hover props.
- [ ] **4. States**: idle, hover, press, focus, loading, success, error, disabled, empty, exit, interrupted. Two-way motion (on ≠ off).
- [ ] **5. Collections**: ready-made variants built on the primitive, with realistic demos (no lorem ipsum).
- [ ] **6. Quality bar**: reduced motion per effect, keyboard, screen-reader announcements, touch, RTL, off-screen pause, SSR safe (no `Math.random`/`new Date()` in render), tokens only.
- [ ] **7. Docs**: demo, install, Animation (exact timings), Reduced motion, API table.
- [ ] **8. Tests**: Playwright per component (render, keyboard, reduced motion, main interaction, mobile overflow).
- [ ] **9. Ship**: typecheck, lint, registry build, `check-docs.sh` ALL_200, update this file, commit, push.

---

## 1. Buttons ✅ (tests pending)

- [x] Study (Animate UI Click, Icon Button, Flip Button; UI Peak; Cult UI; design-md)
- [x] Animated Button: core, 20 skins, 3 shapes, states, async `action`, hold, effects, icons, tempo, tap/hover scale
- [x] Magnetic Button (rebuilt on Animated Button, + tilt)
- [x] State Buttons (19)
- [x] Hold Buttons (5 + `useHold`)
- [x] Click Effect Buttons (9 effects + `ClickEffect` + `ParticleBurst`)
- [x] Icon Buttons (9)
- [x] Flip Button
- [x] Docs: Animation + Reduced motion sections
- [ ] Tests for all button components
- [ ] Live props panel on docs pages
- [ ] Commit and push

## 2. Text effects

- [x] Study
- [x] Core: Text Animate (per char / word / line, presets, trigger, exit, `onAnimationComplete`)
- [ ] Revamp: Flip Words, Gradient Text
- [x] Core: Text Animate (9 presets, char/word/line, in-view/mount, exit, speed)
- [x] Text Effects (16): typewriter, scramble, shimmer, highlight, line reveal, rolling, hover wave, velocity marquee, glitch, circular, proximity, outline fill, spotlight, fancy link, media text, scroll reveal
- [x] Kinetic Text (14, Awwwards/Codrops research): variable weight, odometer, split-flap, tracking reveal, sliced, repel, stroke draw, distort, pixel reveal, echo, fit text, 3D scroll lines, path text, footer wordmark
- [ ] Later: preloader counter → hero handoff, gravity drop, stacking sticky headings, kinetic page transition (blocks)
- [ ] Revamp Flip Words + Gradient Text onto Text Animate
- [ ] Docs · Tests · Ship

## 3. Backgrounds

- [x] Study (whatamesh / Stripe-style gradient technique; apple-intelligence-glow page was blocked)
- [x] Core: Background shell (layers, fade masks incl. pointer spotlight, quality, pointer vars, pause off-screen, reduced-motion freeze, `useCanvasLayer`)
- [x] Background Layers (16): grid, flickering grid, retro grid, meteors, particles, starfield, noise, mesh gradient, cursor spotlight, light beams, rays, ripple, guide lines, halftone wave, WebGL fluid gradient, AI glow
- [x] Revamp: Aurora, Wavy, Dot Pattern, Sparkles, Animated Beam moved to backgrounds/, tempo-aware, layer-ready; sparkles shapes/drift/seed, dot-pattern diagonal/checker/plus-dots, beam delay/repeatDelay
- [ ] Later: shader presets (aurora, silk, plasma), video/image backgrounds with parallax, scroll-linked colour shift
- [ ] Tests · Ship

## 4. Cards

- [x] Study (payment-dashboard KPI card, 21st.dev stat cards, Cult UI, UI Peak notes; uipeak.io is client-rendered, not readable by fetch)
- [x] Core: Card (11 skins incl. halo + sketch, lift/tilt/spotlight/glow/press, loading/empty/error, live flash, slots, asChild)
- [x] Stat Cards (8): KPI (odometer, delta invert, scrub sparkline, 7D/30D/90D, goal), breakdown, goal ring, compare, balance (currencies, privacy), payout countdown, threshold, stat group
- [x] Card Effects (8): holo tilt (foil, depth), flip, expandable (shared layout), reveal, swipe stack, payment card, pricing (digit roll), feature
- [x] Research: RESEARCH-bento-grid.md, RESEARCH-border-beam.md (18 sources each, top 10, variants, gaps, done checklists)
- [x] Bento Grid v2 (moved to cards/): 8 looks incl. 6 JP (ma, washi, seigaiha, editorial/tategaki, transit, hanko), BentoSpacer, expandable details, sortable (drag + keyboard + announcements), lazy/poster, layout resize
- [x] Border Beam v2 (moved to cards/): offset, tempo, forced-colors; new BorderTrace (SVG): comet, halo, follow, progress, edge, ink (JP), kumihimo (JP), red-thread (JP), kintsugi (JP); hover / in-view triggers
- [ ] Retire dashboard/stat-card in favour of KpiCard
- [ ] Later: testimonial cards, profile/team card, product card, image-hover gallery card, notification card
- [ ] Tests · Ship

## 5. Inputs and forms

- [x] Study
- [x] Core: Field (label, description, error, validation states)
- [ ] Revamp: Combobox, Date Picker, File Upload
- [x] New: Input OTP, Switch, Segmented / Toggle Group, Slider / Range, Checkbox, Radio, Password, Smart Field, Color Picker
- [ ] Docs · Tests · Ship

## 6. Overlays and feedback

- [ ] Study
- [ ] Revamp: Toast (stack, swipe, promise, timer bar), Dialog (morph, alert, stacking), Tooltip (delay groups)
- [ ] New: Popover / Floating Panel, Drawer / Sheet, Dropdown, Context Menu, Dynamic Island, Command Palette
- [ ] Docs · Tests · Ship

## 7. Navigation

- [ ] Study
- [ ] Core: gliding highlight primitive (shared by tabs, sidebar, pagination, toggle group)
- [ ] Revamp: Floating Navbar, Dashboard Shell + Sidebar, Pagination, Stepper, Timeline
- [ ] New: Tabs, Dock, Bottom Navigation, Breadcrumbs, Accordion
- [ ] Docs · Tests · Ship

## 8. Data and dashboard

- [ ] Study
- [ ] Revamp: Data Table, Charts, Stat / KPI Card, Progress, Calendar, Empty State, Number Ticker, Marquee
- [ ] New: Circular Progress, Sparkline, Kanban, Sortable List, Activity Feed
- [ ] Docs · Tests · Ship

## 9. Sections, Pro blocks, templates (built from the families)

- [ ] Revamp: Hero A–C, Pricing, Testimonials, Features, FAQ
- [ ] Build: sections 38–50 (CTA, Logo Cloud, Footer, Stats, Comparison, Waitlist, Auth, Contact, Settings, Dashboard Overview, Changelog, 404, Team)
- [ ] Pro blocks (50+), first 5: Hero E waitlist, Hero D mesh + dashboard mock, Stats C metric bento, Bento showcase, CTA C split + image
- [ ] Templates: SaaS landing, analytics dashboard, fintech app

---

## Cross-cutting (do once, reuse everywhere)

- [x] Shared hooks (`lib/hooks.ts`)
- [x] Tempo: library-wide `MotionProvider` + `useTempo` + `pace()` (ButtonsProvider kept as alias)
- [ ] Shared `Swap` (label/content swap) moved to `lib/` for every family
- [ ] Shared gliding-highlight primitive
- [ ] Docs live props panel
- [ ] llms.txt + `.md` per docs page + MCP
- [x] Motion tokens v2 (ideas from Kinesis + Ankh tokens; own values, no copying — Kinesis needs attribution for commercial redistribution):
  - [x] Split springs: spatial (position/scale, may overshoot) vs effects (opacity/colour, never overshoot)
  - [x] Context springs: small control / panel / full screen
  - [x] Intent easings: entrance, exit, emphasis, plus component presets (drawer, modal, toast, popover)
  - [x] Feedback easings: confirm, reject/error, long-press (buttons)
  - [x] Stepped easings (split-flap, odometer) and scroll-scrub easings (scroll-linked text)
  - [x] `--tempo` CSS variable so pure-CSS transitions and keyframes scale with the tempo provider
  - [x] One source → CSS vars, Tailwind `@theme`, typed JS object; tokens in `@layer tokens`
  - [x] Token docs page: each token's use, timing range, reduced-motion behaviour
- [ ] Motion philosophy page (exits faster than entrances, transform/opacity only, interruptible, no motion on keyboard nav)

## Inputs & Forms

- [x] Research: research-forms/ (text-fields, selection-controls, pickers-and-flows, styles-awards-innovation)
- [x] Field & Form: useField (reward early, punish late, async, debounce), Field (label/desc/error, shake, aria wiring), StatusIcon, 8 fieldSkins, Form (error summary + focus, drafts, unsaved guard), FeedbackProvider (opt-in haptics/sound)
- [x] Inputs: TextField (floating, prefix/suffix, clear, emoji-safe count), Textarea (autosize, ⌘↵, IME-safe), PasswordField (lid eye, caps lock, meter, rules, generate), OtpField (single real input, one-time-code, gliding ring, pop/paste stagger, shimmer, wave, shake, 6 skins incl. hanko), TagsInput
- [x] Controls: Checkbox (drawn check, indeterminate, 5 skins), RadioGroup (dot/card/list), Switch (stretch, icons, async rollback, 6 skins), Slider (range, ticks, bubble, weighted), SegmentedControl (drag, glass), ToggleGroup, Rating (half, 5 shapes), ColorPicker (area, hue, alpha, eyedropper, contrast)
- [x] Date Picker v2: typed natural-language dates, form names
- [x] File Upload v2: drag accept/reject, paste, per-file retry
- [x] Stepper v2: optional/error steps, useStepFlow (validate, focus heading)
- [ ] Combobox v2 (create option, async, chips on Field)
- [ ] Sections: Login/Signup, Newsletter/Waitlist, Contact, Settings (autosave, undo, danger zone)
- [ ] Regional: phone/address fields, IME tests, RTL pass
- [ ] Tests · Ship

## Later: AI-native (MCP + agents)

- [ ] Auto-generated contract per component (props schema, states, events, a11y rules, tokens, use / do not use)
- [ ] llms.txt + compact per-component docs
- [ ] MCP v1: search_components, get_contract, install
- [ ] Recipes + compose(blueprint)
- [ ] verify(file): a11y, tokens, reduced motion
- [ ] Agents: build-a-page / review-my-UI agents on top of the MCP

## Plan: finish the core library, then switch to the AI-native model

Added 2026-12-09. Nothing above is removed; this is the order of work.

### Before the model change (core library complete)

- [ ] Forms: Combobox v2; sections Login/Signup, Newsletter/Waitlist, Contact, Settings
- [ ] 6. Overlays and feedback (Toast, Dialog, Tooltip, Popover, Drawer, Dropdown, Context Menu, Dynamic Island, Command Palette)
- [ ] 7. Navigation, on the shared gliding-highlight primitive (Tabs, Sidebar, Pagination, Timeline, Dock, Breadcrumbs, Accordion)
- [ ] 8. Data and dashboard (Data Table, Charts, Progress, Calendar, Empty State, Kanban, Sortable List, Activity Feed); retire dashboard/stat-card for KpiCard
- [ ] Playwright tests for every family
- [ ] Commit and push each family as it lands

Habits while finishing: same prop/state patterns everywhere, tokens only, and a "use when / don't use when" note in each `meta.json` (becomes the agent contract later).

### After the model change

- [ ] Pro blocks and templates, rebuilt as agent recipes (compose) rather than pages sold to browsers
- [ ] "Later" extras from each family (shaders, extra card types, kinetic extras)
- [ ] Docs live props panel
- [ ] Regional fields and RTL pass, when a pilot customer needs them
- [ ] Everything in "Later: AI-native (MCP + agents)", plus: theming from a customer's tokens, private registry, verify, 3 to 5 pilot teams
