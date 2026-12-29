# Research: Border Beam

Date: 2026-12-09. Scope: animated light travelling around a container border, for our React +
Tailwind v4 + Motion library (dark off-black UI, violet primary, electric-blue focus ring, Geist,
motion tokens 100–700 ms plus snappy/gentle/playful springs, reduced motion, pause off-screen).

Our current version: variants `beam` / `shine` (registered `@property` angle) / `trail` (comet),
1 or 2 beams, `trigger` always/hover/focus, `once`, `reverse` (RTL-aware), `delay`, `size`,
`colorFrom`/`colorTo`, `borderWidth`.

Ground rules applied: behaviour and structure are described, not code. No link here points at a
copy of a company's code or at hosted proprietary fonts. Nothing below should be reproduced
recognisably; the brand colours, token timings and API names stay ours.

Star counts and activity are approximate as of late 2026 and should be re-checked before citing.

---

## Technique map (what every implementation reduces to)

| Technique | How it works | Shape fidelity | Cost | Notes |
|---|---|---|---|---|
| Conic gradient + registered `@property` angle | Animate an `<angle>` custom property; paint `conic-gradient(from var(--a))` into the border box only (two-layer background or mask-composite) | Follows any `border-radius` | Repaint of the border layer every frame (not compositor-only) | Our `shine`. Angular speed is constant, so the beam speeds up on the long sides of wide cards. |
| `offset-path` + `offset-distance` | A small gradient blob rides a `rect()`/`inset()`/`xywh()` path with `round`; a border-only mask clips it | Exact rounded rect; constant linear speed | `offset-distance` animation is not composited in all engines; still cheap (one small layer) | Magic UI and Ant Design use this family. |
| SVG `<rect rx pathLength=1>` + `stroke-dasharray`/`stroke-dashoffset` | Dash of length `size` and gap `1 - size` slides along the stroke | Exact, any shape (circle, squircle path, pill) | SVG repaint; Safari GPU spikes reported | Best for progress/draw-on and non-rect shapes; supports a gradient along the stroke only via tricks. |
| Rotating oversized element behind a masked ring | A large conic/linear square rotates with `transform: rotate` under a ring mask | Follows radius | Compositor-only transform: cheapest | Corner speed artefacts; the beam is a "wedge" not a dot. |
| JS path sampling (`getPointAtLength` per frame) | Motion value drives a position along an SVG path; a glow element is translated there | Exact | Main-thread JS every frame | Aceternity "Moving Border" style; flexible but heaviest. |
| Pointer-driven conic mask | JS writes the pointer's angle to a custom property; conic mask lights the nearest border arc | Follows radius | Only repaints on pointer move | Pointer-follow variant; needs proximity gating. |
| Canvas / WebGL / shader | Draw the glow per frame | Anything | GPU, plus a canvas per instance | Libraries.dev native ports use Skia/Metal; overkill on web. |

---

## Results

### 1. Magic UI — Border Beam
- URL: https://magicui.design/docs/components/border-beam (repo: https://github.com/magicuidesign/magicui)
- Licence: MIT. Stars: ~20k+, very active.
- Contains: a gradient-filled square moved along a CSS `offset-path: rect(... round ...)`; Motion animates `offsetDistance` 0 to 100% linear, infinite. Parent layer inherits radius and is masked to the border ring. Props: `size` 50, `duration` 6 s, `delay` (applied negatively so it starts mid-loop), `colorFrom`/`colorTo`, `reverse`, `initialOffset` (0–100), `borderWidth` 1, `transition` override.
- Learn: negative delay to desync multiple instances; `initialOffset` lets a second beam sit at 50%; `offset-path` gives true constant linear speed on rounded rects.
- Gaps there: no reduced-motion handling, no off-screen pause, no trigger modes.
- Verdict: strong (the reference baseline; our API already covers it, add `initialOffset`).

### 2. Ant Design — BorderBeam (antd 6.4+)
- URL: https://ant.design/components/border-beam/
- Licence: MIT. Stars: ~95k, very active.
- Contains: absolutely positioned beam layer injected into the wrapped node, masked to the border, `border-radius: inherit`. Props: `color` (string or `{color, percent}[]` stops), `count` (evenly spaced beams), `items[]` (per-beam `color`/`lineWidth`/`outset`/`size`), `duration` 6 s, `lineWidth` 1px, `outset` (distance from edge; 0 for clipped containers), `size` 100. Hover-reveal demo. Reduced motion: beam is hidden.
- Learn: the `count` + `items` model is a clean generalisation of our 1-or-2 beams; `outset` solves `overflow: hidden` parents; explicit doc line that the beam must not replace focus rings or validation borders.
- Verdict: strong (best API design reference in the set).

### 3. Mantine BorderAnimate (gfazioli)
- URL: https://github.com/gfazioli/mantine-border-animate (docs: https://gfazioli.github.io/mantine-border-animate)
- Licence: MIT. Stars: small (tens to low hundreds), actively released (v3.x).
- Contains: pure CSS/SVG, no per-frame JS. Variants: `beam` with `beamMode` dot / wedge / comet, `glow` (pulsing diffuse), `pulse` (breathing), `draw` (border as progress, `progress` 0–100, `withTrack`), `dash` (marching dashes: `dashSize`, `dashGap`, `count`, `dashCap`). Props: `colorFrom`/`colorTo`/`colorStops`, `trackColor`, `borderWidth`, `borderOpacity`, `blur`, `offset`, `size`, `timingFunction`, `reverse`, `phase`, `iterations`, `onComplete`, `pauseOnHover`, `trigger` (always / hover / focus-within / inView / never), `withMask`, `respectReducedMotion`. Ring is `aria-hidden`; off-screen rings stop. Under reduced motion the border freezes at `progress` instead of vanishing; finite runs fire `onComplete` immediately.
- Learn: the most complete feature set found. `inView` trigger, `iterations` + `onComplete`, progress mode, freeze-not-hide reduced motion, `onComplete` contract under reduced motion.
- Verdict: strong (closest to the "done" bar we want; study behaviour, not styling).

### 4. Border Beam (libraries.dev, Jakub Antalík) — `border-beam` npm
- URL: https://libraries.dev/beam (repo: https://github.com/Jakubantalik/Libraries.dev)
- Licence: not stated on the page; check the repo before depending on it. Activity: active, also ships React Native (Skia/Reanimated) and SwiftUI (Metal) ports.
- Contains: soft multicolour glow riding the border. Props: `size` md / sm / line / pulse-inner / pulse-outside, `colorVariant` colorful / mono / ocean / sunset, `strength` 0–1, `active` (pause), `theme` light/dark. Zero runtime deps, React 18+.
- Learn: named size presets that change the character (a "line" that only runs along the bottom edge, inner vs outer pulse) rather than a raw pixel size; a single `strength` intensity knob; `active` as a pause toggle.
- Verdict: okay (good preset thinking; licence unclear, and its rainbow look is its signature, so do not emulate the palette).

### 5. Cult UI — Border Beam Button / Card / Input
- URL: https://www.cult-ui.com/docs/components/border-beam-button (also `/border-beam-card`, `/border-beam-input`); repo https://github.com/nolly-studio/cult-ui
- Licence: MIT for the open components (repo). Stars: ~3k+, active.
- Contains: thin shadcn wrappers over the `border-beam` package (result 4). Button: text and icon exports (icon requires `aria-label`), `beamSize` sm default, `borderBeamClassName`/`borderBeamStyle`, pass-through `duration`, `active`, `brightness`, `saturation`, `hueRange`, `strength`, `onActivate`/`onDeactivate`. Card: composable header/title/description/content slots, beam layers `pointer-events: none`. Input listed under form controls. States it respects reduced motion.
- Learn: ship the beam as composed primitives (Button, Card, Input), not only as a wrapper; `onActivate`/`onDeactivate` callbacks; keep the button usable when the beam is paused.
- Verdict: okay (useful packaging pattern; the effect itself is borrowed).

### 6. Aceternity UI — Moving Border
- URL: https://ui.aceternity.com/components/moving-border
- Licence: free components but tied to a commercial licence page for the paid tier; treat as not reusable. Stars: n/a (not an OSS repo).
- Contains: button-focused; a glow element travels along an SVG rect path sampled with JS each frame (Motion). Props: `borderRadius` "1.75rem", `as` "button", `duration` 2000 ms, container/border class names.
- Learn: `as` polymorphism; a fast 2 s loop reads as "energetic CTA", 6 s reads as "ambient".
- Verdict: skip (licence and JS-per-frame approach; behaviour already covered by 1–3).

### 7. 21st.dev community "border beam" entries (appica-dev, gooseui, hyperiux, others)
- URL: https://21st.dev/@appica-dev/components/border-beam (plus siblings in the same search)
- Licence: varies; appica-dev's is MIT. Activity: many forks, mostly derivatives of Magic UI.
- Contains: comet glow on border; some add a "reveal on interaction" demo (beam fades in on hover/focus). Install requires a 21st API key.
- Learn: confirms demand for hover-reveal and loading-state framing; little new technique.
- Verdict: skip (derivative; several copy another library's code, so do not link them from docs).

### 8. web.dev — "CSS border animations" (Bramus)
- URL: https://web.dev/articles/css-border-animations
- Licence: article (CC-BY 4.0 text, Apache-2.0 samples per web.dev policy).
- Contains: survey of border animation approaches: border/outline/box-shadow trade-offs, pseudo-element faux borders (box-model drawbacks), multiple backgrounds with `background-origin: border-box` + `background-clip: padding-box`, conic gradient driven by a registered `--angle`, and `border-image` (simple but ignores `border-radius`). Support: `@property` Chrome 85, Firefox 128, Safari 16.4.
- Learn: the two-layer background trick for `shine` needs no extra element; `border-image` is a dead end for rounded cards.
- Verdict: strong (canonical explanation for our `shine` docs page).

### 9. Ryan Mulligan — "CSS @property and the New Style"
- URL: https://ryanmulligan.dev/blog/css-property-new-style/ (demos on CodePen by hexagoncircle)
- Licence: blog; CodePen demos are MIT by CodePen default.
- Contains: registered angle property animated into `conic-gradient(from ...)` on the border box over a solid padding-box layer, 1px transparent border; also animates the angle only on hover.
- Learn: hover-only via changing `animation-play-state` rather than mounting; combining two registered properties (angle + opacity/stop position) for a beam that "breathes".
- Verdict: strong (clear, small, MIT demos).

### 10. Smashing Magazine — "How To Animate Along A Path In CSS" (Temani Afif, 2023)
- URL: https://smashingmagazine.com/2023/10/animate-along-path-css
- Licence: article.
- Contains: `offset-path` with basic shapes and `offset-distance` keyframes, how `offset-rotate` behaves at corners, and rounded `rect()`/`inset()` paths.
- Learn: `offset-rotate: 0deg` vs `auto` decides whether an elongated comet head turns at corners (auto looks right for a comet, wrong for a round dot); path shapes give us pill and circle for free.
- Verdict: strong (the reference for our `beam`/`trail` path maths).

### 11. Motion — SVG animation docs (`pathLength`, line drawing)
- URL: https://motion.dev/docs/svg-animation
- Licence: Motion is MIT.
- Contains: normalised `pathLength` 0–1 plus `pathOffset`/`pathSpacing` on rect/circle/path; springs or tweens drive them.
- Learn: progress mode and "draw-on then idle" can use our existing springs (gentle for draw-on, snappy for complete); `pathOffset` animation is a native way to run a dash around any SVG shape, including squircles.
- Verdict: strong (fits our stack directly).

### 12. MDN — `pathLength` / `path-length` / `stroke-dashoffset`
- URL: https://developer.mozilla.org/en-US/docs/Web/SVG/Attribute/pathLength and https://developer.mozilla.org/en-US/docs/Web/CSS/stroke-dashoffset
- Licence: CC-BY-SA docs.
- Contains: `pathLength` works on `<rect>`; normalising to 1 makes dash maths size-independent.
- Learn: with `pathLength=1`, `size` can be expressed as a fraction of perimeter instead of px, which stays proportional across card sizes.
- Verdict: okay (reference, not inspiration).

### 13. Codrops — "Creating a Border Animation Effect with SVG and CSS"
- URL: https://tympanus.net/codrops/2014/02/26/creating-a-border-animation-effect-with-svg-and-css/
- Licence: Codrops demo licence (free to use in projects, not to redistribute as-is).
- Contains: hover-triggered stroke-dash border draw; notes CSS transitions of `stroke-dasharray`/`stroke-dashoffset` are buggy, keyframes safer.
- Learn: the hover "draw the border in from one corner" is a good `once` variant; prefer keyframes or Motion over CSS transitions for dash properties. Safari needs px units for dashoffset keyframes.
- Verdict: okay (old but the pitfalls still apply).

### 14. Jhey Tompkins-style masked pointer glow (write-up)
- URL: https://rjcnd105.github.io/dg-quartz/kb/css-masked-glow-border (credits the technique to Jhey)
- Licence: personal knowledge base; no code reuse intended.
- Contains: pointer angle computed in JS and written to a custom property; a conic gradient inside a border-only mask (`mask-clip: padding-box, border-box; mask-composite: intersect`) lights the arc nearest the pointer; opacity ramps only within a proximity radius.
- Learn: pointer-follow variant with zero animation loop (updates only on `pointermove`), proximity gating keeps grids of cards cheap; can share one document-level listener across all instances.
- Verdict: strong (best source for a `follow` variant).

### 15. Frontend Masters — "How To Build a Glowing Hover Effect that Follows the Pointer"
- URL: https://frontendmasters.com/blog/glowing-hover-effect/
- Licence: article.
- Contains: radial gradient positioned at pointer custom properties, revealed on hover, applied to border area.
- Learn: radial (spotlight) vs conic (arc) give different characters; radial is better for large surfaces, conic for small controls.
- Verdict: okay (complements 14).

### 16. CSS-Tricks — marching-ants SVG border
- URL: https://css-tricks.com/?p=277034
- Licence: article.
- Contains: short dash on a rect, offset animated to loop: a continuous dashed moving border.
- Learn: the `dash` / "thread" family (many short beams) is one dasharray change away from our beam; basis for a kumihimo-style multi-thread variant.
- Verdict: okay.

### 17. WebKit bug 247241 — animated SVG border GPU usage
- URL: https://auto-bugs.webkit.org/show_bug.cgi?id=247241
- Contains: report of a single animated SVG border driving Safari GPU to ~15%.
- Learn: SVG dash animation is not free in Safari; prefer CSS `offset-path` or a rotating composited layer for ambient loops, reserve SVG for progress and non-rect shapes, and always pause off-screen.
- Verdict: okay (performance evidence).

### 18. MDN — `forced-colors` and `prefers-reduced-motion`
- URL: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors and https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
- Contains: in forced-colors mode backgrounds/gradients are stripped and colours replaced by system colours; reduced-motion query semantics.
- Learn: the beam is background-painted, so it vanishes in forced colors; the host border must remain a real `border` (it becomes `CanvasText`/`ButtonText`). Optionally show a static `Highlight` outline when the beam was signalling state (loading, focus).
- Verdict: strong (required for our accessibility spec).

Not linked on purpose: Framer marketplace "border beam" components and several 21st.dev entries that repackage another library's code; any demo that embeds proprietary fonts.

---

## Variation ideas (collected)

- Single vs dual beams; generalise to `count` with even spacing, or per-beam `items`.
- Comet tail: gradient that fades to transparent behind the head; tail length independent of head size.
- Colour shift: hue travels as the beam travels (stops keyed to `offset-distance`), or beam colour changes per side.
- Glow vs sharp: sharp 1px line plus an optional soft halo (a second, wider, lower-opacity layer, not `filter: blur`).
- Speed/easing: linear for ambient; ease-in-out per lap for "breathing"; spring-driven single lap for `once`.
- Hover/focus only: fade in over a 200–300 ms token, start from the pointer-entry side or from the focused edge.
- Follow pointer: arc lights nearest the pointer; proximity gated.
- Loading/progress: indeterminate (beam loops) to determinate (`value` 0–1 draws the border) to complete (ring closes, one flash, settles).
- Shapes: pill, circle (avatar ring), squircle (SVG path), and "edge" (bottom line only, like an underline accent on inputs).
- Japanese-inspired: ink-brush stroke (variable width, dry-brush break-up via SVG turbulence on a static mask, not per frame), kumihimo (several thin interlaced threads at slightly different speeds and phases), a single red thread (one thin crimson line that draws once and stays, akai ito), gold-leaf kintsugi (static fracture-like segments that catch a slow travelling glint).

---

## 1) Ranked top 10

1. Mantine BorderAnimate (3): most complete behaviour set; inView trigger, progress, iterations, freeze-on-reduced-motion.
2. Ant Design BorderBeam (2): best API shape (`count`, `items[]`, `outset`) and explicit a11y guidance.
3. Magic UI Border Beam (1): baseline technique (`offset-path` + Motion) and `initialOffset`/negative delay.
4. Masked pointer glow write-up (14): the pointer-follow variant with no animation loop.
5. Smashing "Animate along a path" (10): `offset-path` shapes and `offset-rotate` for comet heads.
6. Motion SVG docs (11): progress/draw-on with our own springs, squircle support.
7. web.dev border animations (8): canonical `@property` conic explanation and its limits.
8. MDN forced-colors / reduced-motion (18): mandatory accessibility behaviour.
9. Cult UI Button/Card/Input (5): packaging as composed primitives with activate callbacks.
10. Ryan Mulligan @property (9): hover-only play-state and two-property breathing beam.

## 2) Named variants

1. **Beam** – a single sharp gradient dot travelling at constant linear speed.
2. **Twin** – two beams 180 degrees apart (or `count` N) with independent colours.
3. **Comet** – a bright head with a separately sized fading tail that turns at corners.
4. **Shine** – a conic sweep via registered angle; soft, wide, ambient.
5. **Halo** – sharp line plus a wide low-opacity companion layer for glow without blur filters.
6. **Follow** – the border arc nearest the pointer lights up, gated by proximity, no loop.
7. **Progress** – indeterminate loop that hands over to a determinate draw, then closes and settles.
8. **Edge** – the beam runs only along the bottom edge (input underline / tab accent).
9. **Ink Stroke (JP)** – the border draws once like a brush stroke, with a tapered start and a dry-brush break-up at the tail.
10. **Kumihimo (JP)** – three or four hairline threads at offset phases and slightly different speeds that weave around the shape.
11. **Red Thread (JP)** – one thin crimson thread draws around the card once on reveal and stays as a static accent.
12. **Kintsugi (JP)** – static gold seam segments on the border with a slow glint that travels across them.

## 3) Gap list vs our current version

1. No `inView` trigger or explicit off-screen pause contract (IntersectionObserver + `visibilitychange`, documented).
2. No progress/determinate mode (`value` 0–1) or indeterminate-to-complete handoff for loading.
3. Beam count fixed at 1 or 2; no `count` / per-beam `items[]` (colour, size, width, phase).
4. No `initialOffset`/`phase` to start mid-path and desync a grid of cards.
5. Reduced-motion behaviour undefined: should freeze at a resting position (or show a static highlight), not just disappear; `once` should resolve immediately and fire `onComplete`.
6. No forced-colors handling: the beam vanishes, so state it signals (loading/focus) needs a system-colour fallback, and the real border must stay.
7. No pointer-follow variant.
8. No `iterations` / `onComplete` / `onActivate`/`onDeactivate` callbacks.
9. No `outset` (beam outside the edge) for `overflow: hidden` parents.
10. No shape options beyond inherited radius (circle, pill, squircle path, bottom-edge only).
11. No glow intensity knob; any glow currently risks `filter: blur` cost instead of a layered halo.
12. Shine speed varies along long sides (angular sweep); document it or offer path-based speed correction.
13. No composed primitives (BeamButton, BeamCard, BeamInput) or rule that the beam never replaces the focus ring.

## 4) "Done" checklist

**States**
- [ ] idle (static border only), active (animating), paused (off-screen, tab hidden, `active={false}`), completed (`once`/`iterations`), reduced-motion, forced-colors.
- [ ] hover/focus triggers fade in and out with a token (in 200 ms, out 300 ms), never jump-cut.
- [ ] focus trigger uses `:focus-visible`/`focus-within`, and the electric-blue focus ring is still drawn independently.

**Variants**
- [ ] beam, twin/count, comet, shine, halo, follow, progress, edge.
- [ ] JP set: ink stroke, kumihimo, red thread, kintsugi (each behind a `variant` value, with brand-token colours mapped, no hard-coded hex outside tokens).

**API**
- [ ] `variant`, `count`, `items[]`, `size` (px or perimeter fraction), `borderWidth`, `outset`, `colorFrom`/`colorTo`/`stops`, `strength`.
- [ ] `trigger`: always / hover / focus / inView / manual; `active`; `once`; `iterations`; `reverse` (RTL-aware); `delay`; `phase`.
- [ ] `value` (0–1) for progress; `shape`: inherit / pill / circle / squircle / edge.
- [ ] callbacks: `onComplete`, `onActivate`, `onDeactivate`.
- [ ] works on any element with a positioning context; `as`/`asChild` composition; decorative layer `pointer-events: none`.

**Motion spec**
- [ ] Ambient loop duration is a separate "loop" setting (e.g. 4–8 s per lap), outside the 100–700 ms interaction tokens; document why.
- [ ] Fade in/out and hover reveal use 100–700 ms tokens; `once` draw-on uses the gentle spring; progress completion uses snappy; "playful" only for the celebratory complete flash.
- [ ] Linear easing for laps (constant speed); no easing on looping offset.
- [ ] Twin/count beams evenly phased; desync across siblings via `phase` or negative delay.

**Reduced motion**
- [ ] Loops stop and rest at a defined position (or a static gradient arc); no fade loops either.
- [ ] `once`/`iterations` resolve immediately and fire `onComplete`.
- [ ] Progress mode still reflects `value` (static, no animation between values beyond an instant update).
- [ ] Per-instance override prop, defaulting to the system setting.

**Accessibility**
- [ ] Beam layer `aria-hidden`, no focusable children, no meaning carried by the beam alone.
- [ ] Progress mode is paired with real `role="progressbar"`/`aria-valuenow` or `aria-busy` on the host.
- [ ] Forced colors: beam removed, real border kept in system colour; loading/focus states show a `Highlight` outline.
- [ ] Contrast: the static border meets 3:1 non-text contrast without the beam.
- [ ] No flashing over 3 per second at any speed setting.

**Performance**
- [ ] IntersectionObserver pauses off-screen; `visibilitychange` pauses hidden tabs; play-state toggled, not unmounted.
- [ ] Prefer `offset-path` or composited transform for loops; SVG dash only for progress and non-rect shapes.
- [ ] No `filter: blur` on animating layers; glow via a second gradient layer at low opacity.
- [ ] `contain: paint` on the beam layer; no layout reads per frame; pointer-follow uses one shared listener plus rAF throttling and proximity gating.
- [ ] Budget checked: a 12-card grid with beams stays under a measurable frame budget in Chrome and Safari.

**Demo**
- [ ] Playground with variant, count, trigger, size, speed, colour controls on the off-black surface.
- [ ] Gallery: button, card, input (focus), avatar circle, pill tag, progress loader, card grid (desync).
- [ ] Toggles to preview reduced motion and forced colors.

**Docs**
- [ ] When to use / when not to (never as the only focus or validation signal).
- [ ] Technique notes per variant and browser support (`@property`, `offset-path` shapes, Safari dashoffset units).
- [ ] Props table, accessibility section, performance section, RTL note for `reverse`.
- [ ] Credits section listing the MIT/article sources above; no copied visuals.
