# Research: Bento Grid

Date: 2026-12-09. Scope: the animated React Bento Grid (React, Tailwind v4, Motion; off-black UI, violet primary, electric-blue focus ring, Geist; motion tokens 100–700 ms, snappy/gentle/playful springs).

Our current version: a container-aware grid of feature cards with a featured anchor card, one spotlight shared across cards that follows the pointer, and live animated backgrounds inside cards.

Rules followed: this file describes behaviour and structure only. Product sites are described as generic observed patterns. It links no copied company code and no hosted proprietary fonts. Star counts come from the GitHub API on 2026-12-09.

---

## Results

### 1. Magic UI — Bento Grid
- **URL:** https://magicui.design/docs/components/bento-grid · repo https://github.com/magicuidesign/magicui
- **Licence / activity:** MIT, about 24.1k stars, pushed 2026-12-07.
- **Contains:**
  - `BentoGrid` is a 3-column grid with `auto-rows-[22rem]` and `gap-4`.
  - `BentoCard` defaults to `col-span-3`, and the caller sets the span through `className`. Its props are `name`, `className`, `background` (ReactNode), `Icon`, `description`, `href`, `cta`, plus div props.
  - On hover (300 ms ease-in-out): the icon scales to 0.75, the text block moves up 2.5rem, the CTA slides up from `translate-y-10` and fades in, and a 3% tint overlay appears.
  - Below `lg` the CTA is shown inline and does not move.
  - Decorative layers are `pointer-events-none`.
- **What we learn:**
  - The `background` slot is the right extension point for live content.
  - Swapping the hover CTA for a static one on touch is a good default.
  - Weak points: it uses viewport breakpoints rather than container queries, has no focus state that matches hover, and has no keyboard parity.
- **Verdict:** **Strong** as the baseline API we must at least match. Its motion is basic.

### 2. Aceternity UI — Bento Grid and "Bento Grid Illustrations" block
- **URL:** https://ui.aceternity.com/components/bento-grid · https://ui.aceternity.com/blocks/bento-grids/bento-grid-illustrations
- **Licence / activity:** Free components under Aceternity's own licence; there is no public OSS repo, so check the terms before borrowing structure. Updated often.
- **Contains:**
  - `BentoGrid` with `BentoGridItem` (`title`, `description`, `header`, `icon`, `className`).
  - On hover, the item's content shifts a few px along the x-axis.
  - The blocks pair cards with device mockups and mini illustrations.
- **What we learn:**
  - A "header" slot above the text works as a preview window for live content.
  - The small hover nudge reads well and is cheap.
- **Verdict:** **Okay.** The pattern is useful, but the licence is not OSS, so take structure only.

### 3. React Bits — Magic Bento
- **URL:** https://reactbits.dev · repo https://github.com/DavidHDev/react-bits
- **Licence / activity:** About 53.8k stars, active. GitHub reports the licence as NOASSERTION; the repo states MIT plus Commons Clause, so verify before reuse.
- **Contains:**
  - A bento grid with a shared spotlight, a border glow that follows the pointer, particles, tilt, magnetism and click ripples, all driven by GSAP.
  - Props control the glow colour and particle count, and turn tilt and magnetism on or off.
- **What we learn:**
  - This is the closest reference to our shared spotlight.
  - Effects are toggled one at a time, which is a good API shape: `effects={{ spotlight, tilt, magnet }}`.
  - Watch out: it stacks too many effects, and it depends on GSAP, which we avoid in favour of Motion.
- **Verdict:** **Strong** for interaction ideas. Skip the code and the dependency.

### 4. Kokonut UI — Bento Grid
- **URL:** https://kokonutui.com · repo https://github.com/kokonut-labs/kokonutui
- **Licence / activity:** MIT, about 2.5k stars, pushed 2026-12-09.
- **Contains:**
  - Cards built from an items array, each with spans, a status/tag row and a hover lift with shadow.
  - Mini live widgets inside the cards.
- **What we learn:**
  - Data-driven `items[]` (each with `colSpan`/`rowSpan`) is easier for docs and for AI-kit generation than composing JSX by hand.
- **Verdict:** **Okay.**

### 5. Cult UI — Expandable / ExpandableScreen
- **URL:** https://www.cult-ui.com/docs/components/expandable · https://cult-ui.com/docs/components/expandable-screen · repo https://github.com/nolly-studio/cult-ui
- **Licence / activity:** MIT, about 7.9k stars, pushed 2026-10.
- **Contains:**
  - A compound card that animates between condensed and expanded states using Motion and `react-use-measure`.
  - `ExpandableScreen` morphs the card to full screen through a shared `layoutId`, with configurable `layoutId` and `triggerRadius`.
  - Multiple instances on one page need unique IDs.
- **What we learn:** This is the reference for an expandable bento card (card turns into a detail sheet) and for how to name layoutIds per instance.
- **Verdict:** **Strong** for expand behaviour.

### 6. Motion — Layout animations, shared layout, App Store example
- **URL:** https://motion.dev/docs/react-layout-animations · https://motion.dev/examples/react-app-store · repo https://github.com/motiondivision/motion
- **Licence / activity:** MIT, about 36.2k stars, very active.
- **Contains:**
  - `layout`, `layoutId`, `LayoutGroup`, `AnimatePresence`, and `MotionConfig reducedMotion="user"`.
  - In the App Store example, a grid tile morphs into a centred detail panel and the rest of the grid stays in place.
- **What we learn:**
  - Animate a card changing size with `layout` on each card, all wrapped in a `LayoutGroup`.
  - Correct border-radius distortion with `layout` on the inner content, or with `layout="position"` on text.
  - Reduced motion can be switched globally.
- **Verdict:** **Strong.** It is our engine.

### 7. react-grid-layout
- **URL:** https://github.com/react-grid-layout/react-grid-layout
- **Licence / activity:** MIT, about 22.5k stars, pushed 2026-12-07 (v2 line).
- **Contains:**
  - Drag and resize on a fixed column grid with responsive breakpoints.
  - Layouts are arrays of `{i, x, y, w, h}`, with vertical compaction and static items.
- **What we learn:**
  - Shows how to serialise a dashboard-style editable bento.
  - Its absolute-position and transform model conflicts with CSS Grid spans and container queries.
- **Verdict:** **Okay** as a reference for an "editable" variant. Do not depend on it for the marketing grid.

### 8. dnd-kit (sortable)
- **URL:** https://github.com/clauderic/dnd-kit
- **Licence / activity:** MIT, about 17.9k stars, active.
- **Contains:**
  - `@dnd-kit/sortable` with `rectSortingStrategy` for grids.
  - Keyboard sensors (Space to pick up, arrow keys to move, Space to drop, Esc to cancel).
  - Screen-reader announcements.
- **What we learn:**
  - Accessible drag-to-reorder of CSS Grid children without leaving the grid.
  - Pairs with Motion `layout` so the other cards glide out of the way.
- **Verdict:** **Strong** for a reorderable variant. It sets the a11y bar for drag.

### 9. snapgrid / dnd-grid (lesser-known)
- **URL:** https://github.com/eleung/snapgrid · https://github.com/mblode/dnd-grid
- **Licence / activity:** Both MIT. snapgrid has about 42 stars (pushed 2026-11); dnd-grid has about 17 (pushed 2026-12).
- **Contains:**
  - snapgrid is a react-grid-layout-style grid built on dnd-kit, with drag, resize, repacking and dragging between grids.
  - dnd-grid is a draggable and resizable grid derived from react-grid-layout.
- **What we learn:** A modern repacking algorithm on top of dnd-kit is a viable way to get resize plus reorder.
- **Verdict:** **Okay.** They are small and young; read them, don't depend on them.

### 10. COBE (WebGL globe)
- **URL:** https://github.com/shuding/cobe
- **Licence / activity:** MIT, about 6.1k stars, pushed 2026-12.
- **Contains:**
  - A WebGL globe of about 5 kB with markers, plus `phi`/`theta` and `onRender` hooks.
  - It is the usual "globe card" in feature bentos.
- **What we learn:**
  - The globe tile should be lazy-mounted and paused off-screen. Stop `onRender` updates through an IntersectionObserver and under reduced motion.
- **Verdict:** **Strong** as an optional live-content slot.

### 11. Inspira UI — Bento Grid (Vue port)
- **URL:** https://inspira-ui.com · repo https://github.com/unovue/inspira-ui
- **Licence / activity:** MIT, about 5.1k stars, active.
- **Contains:** A port of the Magic UI/Aceternity bento pattern to Vue.
- **What we learn:** Confirms the API shape has converged across the ecosystem (name, description, icon, background, href, cta, span class).
- **Verdict:** **Skip.** It duplicates the Magic UI pattern.

### 12. 21st.dev — bento registry entries
- **URL:** https://21st.dev/magicui/bento-grid · https://21st.dev/aceternity/bento-grid · community listings
- **Licence / activity:** Varies per entry. Some are MIT; one Magic Bento copy lists an "unknown" licence.
- **Contains:**
  - Dozens of variants: skewed grids, cursor-spotlight cards, staggered scroll-in, and per-card col/row spans from a data array.
- **What we learn:**
  - Market baseline: spotlight, scroll-in stagger and spans are table stakes.
  - What sets a version apart: container-query reflow, keyboard and focus parity, expand and reorder, and live content that pauses off-screen.
- **Verdict:** **Okay** for a survey. Skip entries with unclear licences.

### 13. CSS layout references: container queries, subgrid, bento reflow
- **URL:**
  - https://developer.chrome.com/docs/modern-web-guidance/guides/css/css-layout
  - https://joshwcomeau.com/css/subgrid
  - https://dev.to/dev48v/a-bento-grid-is-just-css-grid-with-intent-equal-tracks-a-row-height-one-hero-that-spans-2x2-27l9
  - https://camoa.github.io/dev-guides/css/css-craft/bento-grid/
- **Licence / activity:** Articles.
- **Contains:**
  - Use `container-type: inline-size` on the wrapper, then go from 3 to 2 to 1 columns with `@container`. Reset spans at the narrowest step.
  - Subgrid lets title, body and footer rows line up across neighbouring cards.
  - Pitfall: don't put `container-type` on the element that uses `grid-template-rows: subgrid`. Put it on an inner wrapper.
  - "Equal tiles are just a grid": asymmetry and one 2×2 hero are what make a grid a bento.
- **What we learn:**
  - Clamp spans per container step, e.g. with `min(var(--span), var(--cols))`, rather than letting the browser auto-place them into holes.
  - Use `grid-auto-flow: dense` only when visual order doesn't matter, because dense packing breaks the relationship between DOM order and visual order for keyboard users.
- **Verdict:** **Strong.**

### 14. Product-site pattern: dev-tool feature bentos (Linear, Vercel, Raycast, Resend, Supabase style)
- **URL:** n/a. These are patterns observed generically; we do not copy any visual.
- **Contains:**
  - Dark surfaces with 1px hairline borders. The grid often shares borders between cells instead of separating them with gaps.
  - A 12-column underlying grid.
  - One hero cell holds the main demo; smaller cells show one fact each.
  - Live content is a typing terminal, a code diff, a keyboard-shortcut chip, a latency sparkline, a world map with pulsing points, or a mini UI replica.
  - Content often starts on scroll-in, and some cells react only to direct hover.
  - The border spotlight is masked to the border, with a radial gradient following the pointer and drawn via `mask-composite`.
- **What we learn:**
  - Shared-border mode (gap 0 with hairlines) is a distinct variant from gapped cards.
  - Each card should show one idea.
  - Live content should be calm: a 2–6 s loop, low contrast.
- **Verdict:** **Strong** as structure guidance.

### 15. Product-site pattern: consumer/fintech bentos (Apple, Stripe, Mercury style)
- **URL:** n/a. These are patterns observed generically.
- **Contains:**
  - Large rounded tiles of mixed sizes, with big numerals or a single product shot per tile.
  - Generous internal padding, and often no visible border; a tonal surface change does the separating.
  - Tiles reveal on scroll with a small rise and fade.
  - Some tiles open a detail overlay; the tile grows into a modal.
  - Fintech variants put a live chart or card visual in the hero tile.
- **What we learn:**
  - A "stat tile" type (big number, label, sparkline).
  - The tile-to-overlay expand pattern.
  - Restraint: only one or two tiles animate at any moment.
- **Verdict:** **Strong.**

### 16. Japanese pattern sources (public-domain motifs)
- **URL:**
  - https://github.com/Thomasorus/Moyo (SVG pattern set incl. seigaiha; pattern colour via CSS custom property)
  - https://packagist.org/packages/atelier/pattern (SVG tile generator incl. seigaiha and asanoha; licence unverified)
  - https://www.toptal.com/designers/subtlepatterns/japanese-asanoha/ (licence per Subtle Patterns terms)
- **Licence / activity:** The traditional wagara motifs themselves are public domain. The files depend on each source's licence.
- **Contains:** Tileable seigaiha (wave), asanoha (hemp leaf), shippo and kikko-style tiles.
- **What we learn:** Draw our own tiles as inline SVG `<pattern>`, with stroke in `currentColor` and opacity at 0.04–0.08 on off-black, masked by a radial fade so the pattern only shows near the spotlight. That way we own the asset.
- **Verdict:** **Okay.** Use them as motif references and author our own SVG.

### 17. W3C / MDN — vertical text (tategaki)
- **URL:**
  - https://www.w3.org/International/articles/vertical-text/
  - https://developer.mozilla.org/docs/Web/CSS/text-combine-upright
- **Licence / activity:** Standards docs.
- **Contains:**
  - `writing-mode: vertical-rl` for CJK, and `text-combine-upright: all` for 2–4 digit numbers (tate-chu-yoko).
  - `sideways-lr` for Latin labels running vertically (spine labels).
- **What we learn:**
  - A vertical "spine" label on the side of a card (section number plus title) gives an editorial look without fake Japanese text.
  - Use `sideways-lr` for English, and `vertical-rl` only when the content really is CJK.
- **Verdict:** **Strong** for the JP variants.

### 18. Editorial and transit-sign grid references (generic patterns)
- **URL:** n/a. These are patterns observed in Japanese editorial magazines and on Tokyo rail wayfinding.
- **Contains:**
  - Editorial grids: strict modular columns with heavy asymmetry. One large image cell is balanced by deliberately empty cells (ma). Thin rules run between columns, small numbered captions sit at corners, and vertical headlines run alongside.
  - Transit signs: colour-coded line chips (a circle or rounded square holding a letter and number), bilingual stacked labels, high contrast, and a single strong accent colour.
  - Muji-style restraint: one typeface, plenty of whitespace, no decorative motion.
- **What we learn:**
  - Empty cells should be first-class: a `spacer` card type.
  - Corner index numbers ("01", "02").
  - Line-chip badges for card categories.
  - A single hanko-red accent dot used once per grid, alongside our violet (so it never competes with the action colour).
- **Verdict:** **Strong.**

---

## 1) Ranked top 10

1. **Motion layout / shared layout / App Store example.** The engine for resize, expand and reorder.
2. **Magic UI Bento Grid.** The API baseline to meet and improve.
3. **Container query + subgrid bento references (#13).** For reflow and aligned card rows.
4. **dnd-kit sortable.** Accessible reorder with keyboard and announcements.
5. **Cult UI Expandable / ExpandableScreen.** The expand-card pattern and per-instance layoutId.
6. **React Bits Magic Bento.** Ideas for shared spotlight, glow and effect toggles (not the code).
7. **Dev-tool product bento pattern (#14).** Shared-border mode and calm live content.
8. **Editorial / transit / Muji references (#18).** The JP variant system.
9. **COBE.** A lightweight live globe slot that can pause.
10. **W3C vertical text guide.** Correct tategaki and sideways spine labels.

## 2) Named variants

1. **Feature** (default): gapped cards with an anchor card, shared spotlight and live backgrounds.
2. **Hairline**: gap 0 with shared 1px keylines, and the spotlight masked to the borders only.
3. **Stat**: big numeral, label and a sparkline per tile, for metrics and pricing pages.
4. **Expandable**: a card morphs into a detail sheet via `layoutId`; the grid stays put; Esc closes.
5. **Sortable**: drag or keyboard to reorder, neighbours glide via `layout`, and the layout is saved through `onReorder`.
6. **Showcase**: one hero 2×2 with live product content, and satellite tiles that show one fact each.
7. **Ma Grid (JP)**: asymmetric layout with intentional empty `spacer` cells, thin keylines, no hover lift, and spotlight only.
8. **Washi (JP)**: a fine grain/paper noise layer, warm off-black, keylines and soft gentle-spring entrances.
9. **Seigaiha (JP)**: a faint wave/asanoha SVG pattern that shows near the spotlight through a radial mask.
10. **Tategaki Editorial (JP)**: a vertical spine label per card (index plus title, `sideways-lr` for Latin), magazine-style asymmetric columns, and corner index numbers.
11. **Eki / Transit (JP)**: line-chip badges for categories, a bilingual stacked title slot and a high-contrast single accent.
12. **Hanko (JP)**: a Muji-restraint grid with one red seal-dot accent on the anchor card and everything else monochrome.

## 3) Gap list vs our current version

1. **No expand state.** Cards can't grow into a detail view (`layoutId` morph, focus trap, Esc to close, scroll lock, return focus).
2. **No reorder.** There is no drag or keyboard reorder, no `onReorder`/`layout` persistence, and no screen-reader announcements.
3. **Keyboard parity.** The spotlight and hover effects need focus-visible equivalents (the spotlight jumps to the focused card's centre). Arrow-key roving between cards is optional, and DOM order must match visual order (avoid `dense` or document why).
4. **Span clamping rules.** Spans need explicit per-container-step rules (`span` → `min(span, cols)`) plus a defined order for the anchor card at 1 column. Avoid holes and auto-placement surprises.
5. **Size-change motion.** Cards changing span or size should animate with Motion `layout`, with text counter-scaled so it doesn't distort, and reflow should run without a jump when the container crosses a step.
6. **Live-content lifecycle.** We need one shared contract for live slots: lazy mount, pause when off-screen or the tab is hidden, a static poster under reduced motion, and an error/fallback state.
7. **Hairline / shared-border mode** is missing.
8. **Spacer / empty cells** for "ma" layouts are not supported as a card type.
9. **Data-driven API.** We lack an `items[]` prop with `colSpan`/`rowSpan`/`variant` alongside composition, which AI-kit generation needs.
10. **Touch behaviour.** Hover-only reveals need an always-visible fallback on `(hover: none)`, and the spotlight should be disabled on coarse pointers.
11. **Subgrid alignment** of title, body and CTA rows across neighbouring cards.
12. **Press state.** Pressed cards need a scale of about 0.98 with the snappy spring, and a link card needs a single clear hit target (the whole card or the CTA, not both).

## 4) "Done" checklist

**States**
- [ ] Rest, hover, focus-visible, pressed, expanded, dragging, drop-target, disabled, loading (skeleton) and live-content error/fallback.
- [ ] Empty grid and single-card grid render sensibly.

**Variants**
- [ ] Feature, Hairline, Stat, Expandable, Sortable, Showcase.
- [ ] JP set: Ma Grid, Washi, Seigaiha, Tategaki Editorial, Eki, Hanko. Each uses tokens only; the violet primary stays the only action colour.

**API**
- [ ] Composition (`<BentoGrid><BentoCard/>`) and data (`items[]`) forms.
- [ ] Card props: `colSpan`, `rowSpan` (both clamped per container step), `featured`, `href` | `onClick`, `background`/`live` slot, `icon`, `title`, `description`, `cta`, `index`, `spine`.
- [ ] Grid props: `columns` (max), `gap`, `variant`, `spotlight` (bool or config), `effects`, `sortable`, `onReorder`, `expandable`, `pauseOffscreen` (default true).
- [ ] Forward ref, `className` merge, `asChild`-style link support, no hard-coded colours.

**Motion spec**
- [ ] Entrance: fade plus 8–12 px rise, stagger 40–60 ms, total under 700 ms, gentle spring, once per view.
- [ ] Hover: lift of 2 px or less, border/spotlight brighten in 150–200 ms.
- [ ] Spotlight: follows the pointer through rAF and CSS variables (no React re-render), and fades out over 300 ms on leave.
- [ ] Press: scale 0.98, snappy spring.
- [ ] Expand/collapse: `layoutId` morph with the gentle spring, about 400–500 ms.
- [ ] Reorder: neighbours move via `layout` with the snappy spring.
- [ ] Reflow on a container step: `layout` animation, no duration over 700 ms.
- [ ] Playful spring is used only for optional delight (badges, icons).

**Reduced motion**
- [ ] `MotionConfig reducedMotion="user"` is applied.
- [ ] Entrance becomes opacity-only.
- [ ] Spotlight becomes static or is shown on focus only.
- [ ] Live backgrounds render a static poster frame.
- [ ] Expand becomes a crossfade with no morph.
- [ ] Reorder moves instantly.
- [ ] Tilt and magnet are off.

**Accessibility**
- [ ] Semantic list (`ul`/`li`) or `section` plus headings, and DOM order equals visual order.
- [ ] One focusable target per card, and focus-visible uses the electric-blue ring.
- [ ] Every effect triggered by hover is also triggered by focus.
- [ ] Expanded card is a dialog: labelled, focus trapped, Esc closes, focus returns to the card.
- [ ] Sortable: keyboard pick up, move and drop, plus live-region announcements.
- [ ] Decorative layers are `aria-hidden`, and live content has a text alternative.
- [ ] Contrast is AA on every variant, including over patterns and grain.
- [ ] Vertical labels have a horizontal accessible name.

**Performance**
- [ ] One pointer listener on the grid, not one per card, and the spotlight is driven by CSS variables.
- [ ] Live content is lazy-mounted and paused by IntersectionObserver and `visibilitychange`.
- [ ] Canvas/WebGL (globe) is capped at DPR 2.
- [ ] Only transform and opacity are animated.
- [ ] Patterns are inline SVG or CSS, not large images.
- [ ] Grain is a tiny tiled noise.
- [ ] No layout thrash on resize: ResizeObserver plus container queries, no JS breakpoints.

**Demo**
- [ ] Interactive playground with a variant switcher, a container-width slider (to show the 3→2→1 reflow), a spotlight toggle, sortable/expandable toggles, a reduced-motion toggle and a live-content-paused indicator.
- [ ] Real use cases: feature section, metrics, and a JP editorial page.

**Docs**
- [ ] Props table and span rules table per container step.
- [ ] Motion token table.
- [ ] Reduced-motion behaviour table.
- [ ] Accessibility notes (keyboard map), and the live-slot contract (mount/pause/poster).
- [ ] Do/don't guidance: one idea per card, no more than two animating tiles at once, and no `dense` packing without a reason.
- [ ] AI-kit snippet using `items[]`.
