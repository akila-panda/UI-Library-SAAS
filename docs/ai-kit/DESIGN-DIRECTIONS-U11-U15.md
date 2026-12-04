# Design directions: U11–U15 (research phase 3)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U11 Floating Navbar:
- CHANGE scroll state: one IntersectionObserver on a 1px sentinel drives compact mode. Replace the scroll listener. Hide-on-scroll-down only after a 100px threshold (current 80px flickers on trackpads), always visible while focus is inside.
- ADD sliding active pill via shared layout (spring.snappy), plus scroll-spy (IntersectionObserver on section targets). Pill follows hover and returns to the active item after duration.base. aria-current follows the spy.
- ADD `variant: 'pill' | 'dock'`. Dock magnification (spring.gentle) only on fine pointers via useFinePointer; touch and keyboard get a static bar with labels on focus-visible. Pill holds about 4 items; above 6, collapse extras into a "More" popover.
- ADD `scroll-margin-top` helper (`--navbar-offset` var set from measured height + offset) so anchors never land under the bar. Safe-area padding top and bottom.
- CHANGE glass: `backdrop-filter` only in compact mode and only on `@supports`; otherwise a solid card/90 surface with a border hairline. No blur while the sheet animates.
- ADD mobile sheet: staggered links (stagger.base, distance.reveal), focus trap, Esc, inert page behind, closes on route/hash change. Dialog z-index above the bar so menus never open underneath it.
- SIGNATURE "pill remembers": when scroll-spy changes section, the pill glides (spring.snappy) and the ring hairline on the new item pulses once at ring/40.
- Reduced motion: pill jumps, no hide/show slide (opacity only, 150ms). RTL: pill and dock mirror via logical properties.

## Design direction for U12 Timeline:
- CHANGE progress line: CSS scroll-driven animation (`animation-timeline: view()`) on a transform: scaleY layer, with the current useScroll path as fallback via `@supports not`. No JS scroll work where supported.
- ADD active-item highlight: the item nearest the 40% viewport line gets full opacity and a primary dot; others sit at muted-foreground. Dot fills when the line reaches it, never before.
- ADD `variant: 'default' | 'changelog' | 'steps'`. changelog = sticky date column (desktop), version badge, tag chips (muted); steps = numbered nodes, same line.
- ADD media slot per item (image/video): reserved aspect-ratio, lazy load, no layout shift, entry fade only (duration.base).
- CHANGE entrance: opacity + distance.reveal only once, spring.gentle. Drop per-item re-triggers. Cap the staggered group at stagger.maxItems.
- KEEP `<ol>`, `align`, `sticky`, RTL start edge. Add `aria-current="step"` on the active item and a visible focus ring on any link inside.
- SIGNATURE "line arrives, dot answers": when the progress line touches a node, the node ring scales 1 → 1.25 → 1 (spring.playful, once) and its date settles to foreground.
- Reduced motion: fully drawn line, all items visible, no dot pulse.

## Design direction for U13 Sparkles:
- CHANGE positions: seeded via useSeededRandom so server and client first frame match. Replace every Math.random. Canvas starts empty on the server; sparkles appear after mount with opacity only.
- CHANGE colour: read `--primary`/`--ring`/`--chart-*` once (and on theme change via the existing MutationObserver). Drop the `#fff` default; `color` accepts a token name.
- ADD particle cap scaled by area and DPR (about density per 10k px², hard max 120), cap DPR at 2, and a frame-time guard that halves density once, never back up.
- ADD `mode: 'cursor'`: short trail (max 12 live particles), fine pointers only, emits on pointer movement only, ignores touch and keyboard, never over inputs.
- ADD `mode: 'text'` that keeps the real text node untouched and unwrapped; the canvas sits behind, aria-hidden, pointer-events none.
- CHANGE pausing to useActive (in view + page visible). Twinkle uses opacity and scale only.
- SIGNATURE "settle sparkle": one star on the word's last letter blinks at spring.playful when the text enters view, then the field idles.
- Reduced motion: static points, no cursor mode.

## Design direction for U14 Dot Pattern:
- ADD `pattern: 'hex' | 'diagonal-stripes'` (SVG `<pattern>`, still SSR-safe). Keep dots, grid, cross.
- ADD `interactive` the cheap way: one rAF-throttled pointermove writes `--dp-x/--dp-y`; a radial-gradient under a larger-dot mask lights nearby dots (primary). No per-dot DOM or JS loop. Fine pointers only; touch stays still.
- CHANGE `animated`/`glow`: seeded cells fade in and out via opacity only, count scaled by grid size, paused by useActive. Replace the hand-written visibility listener and fixed seed with the shared hooks.
- ADD `highlight` cells prop (static emphasis in primary/20) and mask presets: radial, top, bottom, edges. Masks use semantic tokens, never raw colours.
- ADD token-driven CSS variables: dot colour (muted-foreground at 45%), glow (primary), gap, size, proximity.
- SIGNATURE "breath of light": a single slow wave (duration.hero × 12) passes through the grid once on first view, then rests.
- Reduced motion: still grid; the pointer light keeps following, without easing.

## Design direction for U15 Animated Beam:
- CHANGE measuring: one ResizeObserver only (drop the window resize listener); recompute on scroll only when an ancestor scrolls (passive, rAF-throttled). Use useActive instead of the hand-written visibility state.
- ADD `bidirectional`: two staggered strips (stagger.base × 4 apart) on the same path. ADD `pulse`: a small packet with a soft glow that travels the path; glow via drop-shadow filter only on the packet.
- ADD `label`: text on the path (`textPath`), rotated to stay upright, hidden when the path is shorter than the label.
- ADD `<BeamHub center nodes />`: lays out nodes in a split/arc/circle by container width, assigns refs, staggers beams (stagger.base), stacks into a single column on narrow screens. Static base line toggle in border colour.
- CHANGE curvature: allow a cubic path with per-beam bend so hub beams do not overlap; keep the quadratic default so existing props still work.
- KEEP `containerRef/fromRef/toRef`, `reverse`, `dotted`, `gradientStart/Stop` (tokens).
- SIGNATURE "node answers": when the beam arrives, the destination node's border brightens to ring/40 for duration.base.
- Reduced motion: static gradient path, no pulse. RTL: `reverse` flips with direction.
