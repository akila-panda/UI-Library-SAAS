# Selection controls: research report

Date: 2026-12-09. Scope: Checkbox, Radio, Switch, Slider/Range, Segmented control, Toggle group, Select, Combobox/Multi-select, Rating, Color picker.
Context: animated React library (React, Tailwind v4, Motion, shadcn registry), dark off-black UI, violet primary, electric-blue focus ring, Geist, motion tokens (100–700 ms; snappy/gentle/playful springs), reduced motion, pause off-screen. Combobox/Multi-select already shipped.

Method: web search and page reads only. Star counts are taken from third-party indexes where GitHub could not be read directly, and these sources disagree. Treat them as approximate. Awards: none of the libraries below has a verifiable award; "unverified" means no award was found. Pages that could not be read, or that did not contain the asked-for detail, are marked as such.

Rule for this report: describe behaviour and structure only. Do not copy visuals recognisably, and do not lift code from paid or proprietary sources (Motion+ and the vendor marketplaces are cited for behaviour only).

---

## 1. Results (20)

### 1. Base UI (MUI): Switch, Checkbox, Radio, Slider, Select, Toggle Group
- URL: https://base-ui.com/react/components/switch
- Licence: MIT. Stars: unverified (one index shows ~8.6k, possibly mismatched). Activity: very active. shadcn/ui made Base UI the default primitive layer in July 2026 (https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default). Award: unverified.
- Contains: Switch.Root plus Switch.Thumb. Props: `checked`/`defaultChecked`/`onCheckedChange`, `name`, `value`, `uncheckedValue` (submitted when off), `form`, `required`, `disabled`, `readOnly`, `nativeButton`, `inputRef`, `render`. State is exposed as data attributes on both parts: `data-checked`/`data-unchecked`, `data-disabled`, `data-readonly`, `data-required`, and, inside `Field.Root`, `data-invalid`/`data-valid`, `data-dirty`, `data-touched`, `data-filled`, `data-focused`. Validation goes through `Field`. A hidden input handles native form submission.
- Learn: drive every micro-state from data attributes, so Tailwind variants (`data-[checked]:`) key all motion with no React state. `uncheckedValue` fixes the old "unchecked submits nothing" form problem. `readOnly` is a first-class state that most animated libraries miss.
- Verdict: **strong**. This is our likely primitive base, and it matches shadcn's new default.

### 2. React Aria Components (Adobe): Slider, ColorPicker family, RadioGroup, Switch, Select
- URL: https://react-aria.adobe.com/Slider ; https://react-aria.adobe.com/ColorPicker
- Licence: Apache-2.0. Stars: ~14–15k (adobe/react-spectrum). Award: unverified.
- Slider: `value`/`defaultValue` (an array gives multiple thumbs), `onChange` while dragging and `onChangeEnd` on release, `minValue`/`maxValue`/`step`, `formatOptions` (Intl), `orientation`, `isDisabled`. Parts: SliderOutput, SliderTrack, SliderFill (with `offset` for a bipolar fill from a centre), SliderThumb (`index`). States: `data-dragging`, `data-disabled`, `data-orientation`. Each thumb needs its own `aria-label`. A documented pattern pairs editable NumberFields with the thumbs, and Arrow at an input boundary hops to the next thumb's field. Forced colours: fill uses `Highlight`, borders `ButtonBorder`, disabled `GrayText`.
- ColorPicker: ColorArea (2D, any `xChannel`/`yChannel`), ColorSlider (one channel, including alpha), ColorWheel, ColorSwatchPicker, ColorField (hex or one channel), `parseColor`, and `getColorChannels(space)` (RGB/HSL/HSB). The page does not cover eyedropper, forced colours, or ColorArea announcements; those details were not on the page read.
- Learn: separate `onChange` from `onChangeEnd` (needed for "commit" haptics and sound). Offer a fill offset for bipolar sliders and a number-field escape hatch for exact entry. The forced-colours token mapping can be copied as an approach.
- Verdict: **strong**. It is the accessibility reference, and the best colour-picker architecture available.

### 3. shadcn/ui
- URL: https://ui.shadcn.com
- Licence: MIT. Stars: ~110–124k (sources differ). Award: unverified.
- Contains: Checkbox, RadioGroup, Switch, Slider, ToggleGroup, Select, NativeSelect, Combobox. These are minimal and nearly motion-free, with a `focus-visible` ring and `aria-invalid` styling. There is no Rating or Color picker in core.
- Learn: this is the registry and file-shape baseline, and the API naming our users already expect. We gain an edge by matching its API and adding motion, states and extra variants.
- Verdict: **strong** as the API contract; **skip** as a motion reference.

### 4. Radix Primitives
- URL: https://www.radix-ui.com/primitives
- Licence: MIT. Stars: ~18.8k (Star History, Apr 2026). Award: unverified.
- Contains: Checkbox (with an `indeterminate` state), RadioGroup (roving focus), Switch, Slider (multi-thumb, `minStepsBetweenThumbs`), ToggleGroup (single/multiple, `rovingFocus`, `loop`), Select (typeahead, item-aligned positioning). States are exposed as `data-state="checked|unchecked|indeterminate"`.
- Learn: `minStepsBetweenThumbs` for range sliders. Select's item-aligned mode places the selected item over the trigger, which is the macOS pop-up button behaviour. It is still maintained but no longer shadcn's default.
- Verdict: **okay**. Support it as a `-b radix` variant only if the registry needs it.

### 5. WAI-ARIA APG: Radio, Checkbox, Switch, Slider, Listbox, Toolbar patterns
- URL: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- Licence: W3C document licence. Award: n/a.
- Contains: in a radio group, Tab enters on the checked item (or the first), and arrows move focus and check together, wrapping. Inside a toolbar, arrows only move focus and Space/Enter checks. The page links roving tabindex and aria-activedescendant implementations.
- Learn: the segmented control and toggle group must decide whether they behave like a radio group (arrows select) or a toolbar (arrows move focus only). Document the choice for each component.
- Verdict: **strong** as the keyboard specification.

### 6. Vercel Geist: Choicebox (radio and checkbox cards)
- URL: https://vercel.com/geist/choicebox
- Licence: proprietary design system (docs are public). Award: unverified.
- Contains: ChoiceboxGroup `type="radio" | "checkbox"`. Each tile has a title, description and optional icon, and the whole tile is the click and focus target. When selected, a corner check or dot appears; Geist states that the border alone is not enough. Disabled works per group or per item, with a tooltip saying why. Guidance: 4–6 tiles, then switch to Select or Combobox; wrap the group in fieldset/legend; do not override arrow or Space keys. The page read did not show Geist's switch or slider pages.
- Learn: the selected state must not rely on colour alone (good for forced colours and colour-blind users). "Disabled with a reason" is a pattern worth adopting.
- Verdict: **strong** for radio and checkbox cards (behaviour only).

### 7. Animate UI (imskyleen / animate-ui)
- URL: https://animate-ui.com/docs
- Licence: MIT (per ecosyste.ms). Stars: ~3.2k–4.7k (sources conflict). Beta. Award: unverified.
- Contains: animated wrappers over Radix, Base UI and React Aria primitives, installed with the shadcn CLI. Stated rules: springs and short tweens with a strong ease-out, exits faster than entrances, transform and opacity only, interruptible animations, no motion for keyboard navigation, and reduced motion respected "without any setup". The docs landing page did not list components, so its checkbox, switch and radio coverage could not be confirmed.
- Learn: this is the closest competitor to our positioning. "No motion on keyboard navigation" is a sharp rule worth adopting for arrow-key moves in segmented controls and radio groups. The multi-primitive-base strategy is a differentiator we should weigh.
- Verdict: **strong** (competitor benchmark).

### 8. Cult UI: Halo Switch, Halo Toggle Group
- URL: https://21st.dev/@cult-ui/components/halo-switch
- Licence: MIT. Stars: ~3.7k–6k (conflicting). Award: unverified.
- Contains: a switch with a spring-animated thumb, a frosted translucent track, and an enlarged touch hit area for settings rows. Depends on `motion` and `@base-ui/react`. The 21st.dev page did not list props, spring values or a11y details.
- Learn: Base UI plus Motion is the same stack as ours. Separating the hit area from the visual size is the right way to meet 44px without bloating visuals.
- Verdict: **okay** (validates the stack; thin documentation).

### 9. Motion: Segmented Toggle (Motion+) and the layout animation tutorial
- URL: https://motion.dev/ui/components/segmented-toggle ; https://motion.dev/tutorials/react-layout-animation
- Licence: Segmented Toggle is paid (Motion+). The tutorial is free to read. Award: unverified.
- Contains: a shared pill that slides between options on a "snap spring" through `layoutId` (overridable). The root is `role="group"` with `ariaLabel`. Spring numbers are not shown, and the page does not document keyboard behaviour. Motion also reports a "MotionScore" grade for render cost.
- Learn: the canonical gliding-pill technique is a shared `layoutId`. Expose `layoutId` so two controls on one page do not cross-animate. A render-cost score is a good idea for our docs.
- Verdict: **okay**. Learn the technique; do not use the paid source.

### 10. react-colorful
- URL: https://github.com/omgovich/react-colorful
- Licence: MIT. Stars: ~3.6k. Last commit date could not be read from the page. Award: unverified.
- Contains: Hex, RGB(A), HSL(A), HSV(A), OKLCH and OKLab pickers (object and string variants), plus HexColorInput. 0 dependencies. About 3 KB gzipped for Hex (the README says 3.1 KB, the table 3.4 KB tree-shaken); the OK* pickers are about 6 KB. Claims WAI-ARIA compliance and touch support. `onChangeEnd` fires on keyup and pointer release.
- Learn: OKLCH support matters for a violet-primary system, where perceptual lightness keeps hue changes even. Stay tiny and dependency-free.
- Verdict: **strong** as an engine option, or as a size benchmark for our own picker.

### 11. Kibo UI: Color Picker
- URL: https://www.kibo-ui.com/components/color-picker
- Licence: MIT (per its registry listing; not confirmed on the page). Award: unverified.
- Contains: a picker modelled on a well-known design tool's picker (do not copy the look). Installed with `npx kibo-ui@latest add color-picker`. Eyedropper support could not be confirmed.
- Learn: shadcn-registry distribution of a composite picker (area, hue, alpha, format select, input).
- Verdict: **okay**.

### 12. Dice UI: Rating, Color Picker
- URL: https://www.diceui.com/docs/components/rating ; https://www.diceui.com/docs/components/color-picker
- Licence: MIT. Award: unverified.
- Contains: Rating with half values (`step` 0.5), keyboard navigation and form integration. A shadcn-compatible color picker.
- Learn: Rating built as an accessible slider-like control with form integration, not a set of clickable stars.
- Verdict: **okay**.

### 13. Ark UI (Chakra / Zag): Rating Group, Color Picker
- URL: https://ark-ui.com/docs/components/rating-group
- Licence: MIT (repo; not stated on the page read). Award: unverified.
- Rating Group contains: `count` (default 5), `allowHalf`, `readOnly`, `disabled`, `required`, `invalid`, `value`/`defaultValue`, `onValueChange`, `onHoverChange`, `name`/`form` (hidden input), `translations`. Item states: `data-checked`, `data-highlighted` (hover preview), `data-half`, `data-readonly`, `data-disabled`. Keys: ArrowRight/Left change the value (by halves if allowed), Enter selects. `invalid` sets `aria-invalid`.
- Learn: `onHoverChange` plus `data-highlighted` is the clean model for hover preview: preview state is separate from the committed value. `translations` handles localised "3.5 of 5 stars" strings.
- Verdict: **strong** for the Rating API shape.

### 14. ReUI: Rating
- URL: https://reui.io/docs/components/base/rating
- Licence: MIT (unverified on page). Award: unverified.
- Contains: Base UI or Radix variants and decimal partial stars. Editable mode is pointer-click based, so keyboard support may be limited.
- Learn: an anti-pattern to avoid. Pointer-only rating fails WCAG 2.1.1.
- Verdict: **skip** (cautionary example).

### 15. WebKit: `<input type="checkbox" switch>` with iOS haptics
- URL: https://webkit.org/blog/15054/an-html-switch-control/
- Licence: n/a (platform). Award: n/a.
- Contains: a native switch in Safari 17.4+. Safari 18 release notes list haptic feedback on iOS when it is toggled. Browsers without support render a plain checkbox. A community library (ios-haptics) used a hidden switch plus a label click to trigger haptics programmatically; its README claims Apple closed this in iOS 26.5, and a WebKit bug asks for user activation. That claim is unverified against Apple sources.
- Learn: render our Switch over a real `<input type="checkbox" switch>` (visually hidden), and genuine user taps on iOS get system haptics for free, with no hacks. Do not ship the programmatic-haptics trick; it is fragile and being closed.
- Verdict: **strong** (cheap, real haptics).

### 16. EyeDropper API
- URL: https://developer.chrome.com/docs/capabilities/web-apis/eyedropper ; https://caniuse.com/mdn-api_eyedropper
- Licence: n/a. Award: n/a.
- Contains: Chromium desktop 95+. A Blink intent (Oct 2026) enables it on Android around M158. Firefox and Safari do not support it. Feature-detect with `'EyeDropper' in window`. It needs a user gesture and returns `sRGBHex`.
- Learn: show the eyedropper button only when it is supported (hide it, do not disable it). Animate the swatch receiving the sampled colour.
- Verdict: **strong** (required for the "done" checklist).

### 17. Apple HIG / Liquid Glass controls (iOS 26, macOS 26)
- URL: https://developer.apple.com/videos/play/wwdc2025/323/ ; https://developer.apple.com/design/human-interface-guidelines
- Licence: n/a (guidance). Award: Apple Design Awards go to apps, not controls; none applies here.
- Contains: in iOS 26, slider and switch knobs turn into a glass lens while being dragged, then settle back. Apple advises using glass sparingly and only on the navigation layer. Controls gain an extra-large size. A forum thread reports the UISwitch glass highlight is not clipped by ancestor bounds. A Macworld critique argues that transparent toggles draw attention away from their purpose. Apple's exact timing curves were not found.
- Learn: the strongest idea is *state-dependent material*: the thumb changes material or scale only while pressed or dragged, so the effect is tied to touch and is not decoration. Keep it optional, and let glass fall back to solid under `prefers-reduced-transparency` and forced colours.
- Verdict: **strong** as an interaction reference (do not copy the visuals).

### 18. Framer Marketplace: "Liquid Glass Switch"
- URL: https://www.framer.com/marketplace/components/liquid-glass-switch/
- Licence: marketplace (proprietary). Award: unverified.
- Contains: a 3D perspective thumb and a vendor-claimed 0.7 s cubic-bezier toggle.
- Learn: 0.7 s is at the top of our token range and too slow for a frequent control. This confirms the switch should use a snappy spring (≤300 ms perceived).
- Verdict: **skip** (proprietary; useful only as a counter-example).

### 19. 21st.dev community: segmented controls, switches, colour pickers
- URL: https://21st.dev/community/components/explore/toggle-component ; https://21st.dev/@ssicevs/components/segmented-control.md
- Licence: per component, mostly MIT. Award: unverified.
- Contains: segmented controls with a shared-layout spring pill. One "squishes" on press and lets the user drag the pill across segments. Many colour pickers (some wrap @uiw/react-color).
- Learn: a pill you can drag across segments (with velocity snap) is the standout gesture idea for segmented controls. Quality and accessibility vary widely, so audit before trusting.
- Verdict: **okay** (idea mining only).

### 20. UI-skills playbook, "Use ease-out instead of springs for feedback" (Emil Kowalski-derived)
- URL: https://www.ui-skills.com/playbook/use-ease-not-spring-for-feedback ; https://animations.dev
- Licence: content (read only). Award: unverified.
- Contains: guidance that instant feedback (press, check) suits a short ease-out, while springs suit spatial moves. Sample springs: `{type:"spring", duration:0.5, bounce:0.2}`. Jakub K.'s toolbar (https://jakub.kr/components/toolbar) uses a shared-layoutId background with direction-aware motion.
- Learn: split our token use. Press, check-draw and colour change use tweens (100–200 ms ease-out). Thumbs, pills and dots use springs. Direction-aware pills (overshoot in the direction of travel) read as physical.
- Verdict: **strong** (motion doctrine).

### 21. Uiverse.io (community CSS controls)
- URL: https://uiverse.io/switches ; https://uiverse.io/checkboxes ; https://uiverse.io/radio-buttons
- Licence: MIT (site-wide). Award: unverified. The pages were not read this session, so the descriptions below are from prior knowledge.
- Contains: thousands of CSS-only switches, checkboxes and radios across every style: neumorphic, retro, day/night, brutalist and more.
- Learn: a style-direction mood board for the variant lists below. Accessibility is usually poor (missing labels, focus styles, forced colours).
- Verdict: **okay** for inspiration; **skip** for code.

Not read or not useful this session: Magic UI and Aceternity have no first-class selection-control family that could be confirmed. Linear, Raycast, Stripe, Notion, Attio and Arc are closed products with no public component docs for these controls; their behaviours are noted in section 3 from general product knowledge and marked unverified. Dribbble and Awwwards case studies were not read; no award is claimed.

---

## 2. Cross-cutting findings: micro-states, motion and accessibility

**State model (all components).** Expose `data-` attributes for: hover, focus-visible, pressed (`data-pressed` on pointerdown), checked/unchecked/indeterminate, disabled, readonly, loading, invalid, dragging (slider, colour area), highlighted (preview). Motion keys off attributes, not React state.

**Motion split.**
- Tween, ease-out, 100–200 ms: press scale (0.96–0.98), check-path draw, colour and opacity changes, focus ring.
- Snappy spring: switch thumb, radio dot, segmented pill, slider thumb settle, rating star pop.
- Gentle spring: select or listbox open, colour-picker popover.
- Playful spring: rating emoji, "celebrate" variants only, behind a prop.
- Exits are faster than entrances. Keyboard-driven moves get no spring overshoot (instant or a short tween), following the Animate UI rule.

**Reduced motion.** Disable overshoot, scale and draw-on. Keep state changes visible through instant opacity or colour changes. Keep progress indicators (the switch loading spinner) but slow them down or swap in a static dot.

**Forced colours.** Map fill to `Highlight`, borders to `ButtonBorder`, disabled to `GrayText`, and text to `CanvasText` (React Aria pattern). Checked state must change *shape* (check glyph, dot, thumb position), never only colour (Geist rule). Use `forced-color-adjust: none` only on thumbs or swatches where the colour is the data.

**Touch targets.** WCAG 2.2 SC 2.5.8 sets a 24×24 CSS px minimum; aim for 44 px on touch through an invisible hit area (`::before` inset negative) so visuals stay compact (Cult UI Halo pattern).

**Keyboard reference.**
- Checkbox: Space toggles.
- Radio group: arrows move and select (wrapping), Tab enters on the checked item.
- Toolbar toggle group: arrows only move focus, Space/Enter toggles.
- Switch: Space; Enter optional.
- Slider: arrows step; PageUp/PageDown step ×10; Home/End go to min/max.
- Select: typeahead, Home/End, Escape.
- Rating: arrows (by halves if allowed), Home/End.
- Colour area: arrows on two axes, with Shift for large steps.

**Haptics and sound.** On iOS Safari 18+, a real `<input type=checkbox switch>` gets system haptics on genuine taps. Elsewhere, use `navigator.vibrate(5–10)` on Android Chrome only, opt-in. Sound is opt-in through a provider (`<FeedbackProvider sound haptics>`), muted by default, and never on hover. Slider "detents": fire a tick at each step or tick mark during drag, throttled to at most one per 40 ms.

**Pause off-screen.** Only ambient effects need it (shimmer on glass, idle pulsing on a loading switch, an animated conic hue ring). Use IntersectionObserver through the existing tempo provider.

---

## 3. Final deliverables

### 3.1 Ranked top 10 for "selection controls"
1. **Base UI** (#1): our primitive base; data-attribute state model, `readOnly`, `uncheckedValue`, Field validation.
2. **React Aria Components** (#2): accessibility reference; slider (`onChangeEnd`, fill offset, multi-thumb), forced-colours mapping, colour-picker architecture.
3. **WAI-ARIA APG** (#5): keyboard specification, and the radio-group-or-toolbar decision.
4. **Animate UI** (#7): direct competitor; motion doctrine to match or beat.
5. **Ark UI Rating Group** (#13): best Rating API (preview vs commit, half, translations).
6. **Vercel Geist Choicebox** (#6): card selection behaviour, the "not colour alone" rule, disabled-with-reason.
7. **WebKit native switch haptics** (#15): free, real haptics on iOS.
8. **react-colorful** (#10): OKLCH and tiny-size benchmark for the colour picker.
9. **Motion layout and Segmented Toggle** (#9) plus the **ease-vs-spring doctrine** (#20): gliding-pill technique and motion split.
10. **Apple Liquid Glass controls** (#17): state-dependent material on drag.

### 3.2 Variants per component (named, tagged)

**Checkbox**
1. Ink Draw: the check path draws with `pathLength`, ~180 ms ease-out. *(Minimal/editorial)*
2. Indeterminate Morph: the dash morphs into a check (shared path), not a cross-fade. *(Fintech)*
3. Hanko Stamp: square stamp with slight rotation and a press squash. *(Japanese)*
4. Frost Tile: glass box whose fill blooms from the pointer origin. *(Glass)*
5. Pressed Key: inset shadow deepens on check, like a keycap. *(Neumorphic/tactile)*
6. Thick Border X: 3 px border, hard offset shadow, no easing. *(Brutalist)*
7. Pixel Tick: 8-bit stepped tick using `steps()`. *(Retro/Y2K)*
8. Ballot Box: paper box with a hand-drawn tick of varying stroke width. *(Skeuomorphic)*
9. Jelly Check: playful spring squash and stretch on check. *(Playful/organic)*
10. Scanline Lock: reticle corners snap in, with a monospace "OK" label. *(Sci-fi)*
11. Gilt Line: hairline gold check, slow 300 ms draw. *(Luxury)*
12. Strike-through List: a checkbox row whose label strikes through on check (to-do lists). *(Scandinavian)*

**Radio**
1. Dot Grow: the dot scales up from 0 with a snappy spring. *(Minimal/editorial)*
2. Dot Morph Travel: one dot slides between options through a shared layout. *(Fintech)*
3. Plan Cards: whole-card target with a corner indicator, title and description. *(Fintech)*
4. Enso Ring: the ring draws closed on select. *(Japanese)*
5. Glass Lens: the selected card gets a refractive highlight while pressed. *(Glass)*
6. Push Button Radio: the selected option stays pressed in, like a car-radio bank. *(Skeuomorphic)*
7. Block Select: inverts to black on white, no animation. *(Brutalist)*
8. Chunky Pills: rounded pills with a blob morph between them. *(Playful/organic)*
9. Felt Swatch: muted tone cards with a soft border shift. *(Scandinavian)*
10. Region Chips: flag or locale chips that are radio-semantic but chip-styled. *(Regional)*

**Switch**
1. Snap Thumb: snappy spring with slight overshoot. *(Minimal/editorial)*
2. Lens Thumb: the thumb scales up and turns into a glass lens while pressed or dragged. *(Glass)*
3. Stretch Thumb: the thumb stretches toward the target while pressed, iOS-like. *(Neumorphic/tactile)*
4. Icon Thumb: the check or cross icon inside the thumb cross-rotates. *(Fintech)*
5. Loading Switch: the thumb holds a spinner, the track dims, and the switch is `aria-busy`. On optimistic failure it springs back with a shake. *(Fintech)*
6. Day/Night: a sun-to-moon morph inside the thumb. *(Playful/organic)*
7. Rocker: a 3D rocker that tilts with `rotateX`. *(Skeuomorphic)*
8. Toggle Lever: an aircraft-style lever flip. *(Sci-fi)*
9. Slab: a rectangular track with "ON/OFF" text. *(Brutalist)*
10. LCD: segmented LCD "0/1". *(Retro/Y2K)*
11. Hairline: a 1 px track with a small knob and no fill. *(Luxury)*
12. Draggable Physics: the thumb follows the pointer and snaps by velocity. *(Neumorphic/tactile)*

**Slider / Range**
1. Hairline Fill: thin track, with the thumb growing on hover or drag. *(Minimal/editorial)*
2. Value Tooltip: a bubble springs up on drag and follows the thumb with lag. *(Fintech)*
3. Detent Ticks: tick marks that pulse as the thumb crosses, with haptic or sound ticks. *(Neumorphic/tactile)*
4. Dual Thumb Range: thumbs cannot cross, with a `minStepsBetweenThumbs` gap; the fill between them glides. *(Fintech)*
5. Bipolar: fill grows from centre (for EQ or balance). *(Sci-fi)*
6. Elastic Overdrag: rubber-band stretch past the ends, Apple-like. *(Playful/organic)*
7. Volume Wedge: track thickness grows with value. *(Scandinavian)*
8. Glass Lens Thumb: the thumb magnifies the track while held. *(Glass)*
9. Fader: a mixing-console fader cap with scale marks. *(Skeuomorphic)*
10. Histogram Range: a range over a price-distribution histogram, with bars outside the range dimmed. *(Fintech)*
11. Ruler: a scrollable ruler under a fixed needle. *(Japanese)*
12. Stepped Blocks: discrete block segments. *(Brutalist / Retro/Y2K)*

**Segmented control**
1. Gliding Pill: shared layoutId, snappy spring. *(Minimal/editorial)*
2. Direction-Aware Pill: stretches toward the travel direction, then settles. *(Playful/organic)*
3. Draggable Pill: drag across segments and snap by velocity. *(Neumorphic/tactile)*
4. Underline Tab: a 2 px underline glides beneath the options. *(Scandinavian)*
5. Glass Pill: a frosted pill over the track. *(Glass)*
6. Inset Groove: the pill sits in a sunken groove. *(Neumorphic/tactile)*
7. Hard Swap: inverted block with no animation. *(Brutalist)*
8. Icon-Only Compact: icon segments with tooltips. *(Fintech)*
9. Period Switcher: Day/Week/Month with numeric cross-fade. *(Fintech)*
10. Noren: curtain-like panels shift on select. *(Japanese)*

**Toggle group**
1. Formatting Toolbar: B/I/U with toolbar keyboard semantics. *(Minimal/editorial)*
2. Filter Chips: multi-select chips with a check that slides in and the chip widening (layout). *(Fintech)*
3. Alignment Group: single-select icons with a gliding background. *(Scandinavian)*
4. Pressed Keys: keycap depression on press. *(Neumorphic/tactile)*
5. Glass Chips. *(Glass)*
6. Sticker Chips: slight random rotation, with bounce on select. *(Playful/organic)*
7. Outline Blocks. *(Brutalist)*
8. Day-of-Week Picker: M T W T F S S circles. *(Regional: week-start aware)*
9. HUD Toggles: bracketed labels that glow on. *(Sci-fi)*

**Select**
1. Native Select Styled: `appearance: base-select` where supported, otherwise native. *(Minimal/editorial)*
2. Item-Aligned Popover: the selected item opens over the trigger (macOS style). *(Scandinavian)*
3. Scale-from-Trigger: origin-aware scale and fade, gentle spring. *(Fintech)*
4. Glass Menu. *(Glass)*
5. Wheel Picker: iOS-style scroll wheel on touch. *(Skeuomorphic)*
6. Command Select: an inline filter input appears on open (Raycast-like, unverified). *(Sci-fi)*
7. Grouped with Descriptions: two-line items. *(Fintech)*
8. Country/Currency Select: flags, dial codes, locale-sorted. *(Regional)*
9. Hard Dropdown: no radius or shadow, with a 2 px border. *(Brutalist)*
10. Ticker Select: the value rolls vertically on change. *(Retro/Y2K)*

**Combobox / Multi-select** (already shipped: these variants extend it)
1. Chip Morph: the selected option flies from the list into a chip through a shared layout. *(Playful/organic)*
2. Create Option: "Create 'xyz'" row with an inline colour or icon picker (Notion/Attio-like, unverified). *(Minimal/editorial)*
3. Async with Skeleton Rows plus Stale-While-Typing. *(Fintech)*
4. Overflow "+3" chip that expands on focus. *(Scandinavian)*
5. Tag Input with paste-split (commas and newlines). *(Fintech)*
6. People Picker: avatars with a presence dot. *(Minimal/editorial)*
7. Glass Palette. *(Glass)*
8. Terminal Combobox: monospace with fuzzy-match highlights. *(Sci-fi)*

**Rating**
1. Star Fill: the fill sweeps across with clip-path; preview on hover is separate from the committed value. *(Minimal/editorial)*
2. Half Star: split hit areas, with arrow keys stepping by 0.5. *(Fintech)*
3. Emoji Scale: five faces, where the hovered face scales and the rest desaturate. *(Playful/organic)*
4. Pop and Particles: stars burst on commit (suppressed under reduced motion). *(Playful/organic)*
5. Numeric NPS 0–10: a segmented bar with a colour ramp. *(Fintech)*
6. Thumbs Up/Down: binary, with the count rolling. *(Scandinavian)*
7. Hearts Read-only with fractional display. *(Luxury)*
8. Pixel Hearts: a game health bar. *(Retro/Y2K)*
9. Sakura Petals: petals open with each step. *(Japanese)*
10. Slider-Rating: a continuous drag with a snapping value. *(Neumorphic/tactile)*

**Color picker**
1. OKLCH Area: an L×C area with a hue strip and gamut-boundary line. *(Minimal/editorial)*
2. Compact Popover: swatch trigger, area, hue, alpha, hex field. *(Fintech)*
3. Swatch Grid only: brand tokens with a check on the selected swatch. *(Scandinavian)*
4. Hue Wheel plus Triangle. *(Skeuomorphic)*
5. Eyedropper-first: a big sample button with a loupe animation (Chromium only, feature-detected). *(Sci-fi)*
6. Contrast-Aware: live APCA/WCAG ratio against a chosen background, with pass/fail badges. *(Fintech)*
7. Glass Picker over the canvas. *(Glass)*
8. Palette Generator: tints and shades from a single seed. *(Minimal/editorial)*
9. Paint Mixer: drag blobs to mix colours. *(Playful/organic)*
10. Traditional Colours: named regional palettes (for example Japanese traditional colour names). *(Japanese / Regional)*
11. Neon HUD: glowing hue ring. *(Sci-fi)*
12. Riso Inks: a limited spot-colour set. *(Retro/Y2K)*

### 3.3 Five most impressive interactions and why
1. **Liquid lens thumb on drag (Apple iOS 26 switch and slider).** The material changes only while the thumb is touched, so the effect signals "you are holding this" rather than decorating it. It is meaningful, transient and cheap if it is limited to the pressed state.
2. **Draggable gliding pill (segmented control, 21st.dev community variants).** It turns a click target into a physical object: drag, release and a velocity snap to the nearest segment. It feels native and satisfies both pointer and keyboard users if arrow keys stay instant.
3. **Native-switch haptics (WebKit `switch` attribute).** It gives real tactile feedback on iOS with zero JavaScript, it is the only honest way to get web haptics on iPhone, and it degrades safely to a plain checkbox.
4. **Slider detents with step feedback (React Aria `onChange`/`onChangeEnd` split plus tick haptics or sound).** It makes discrete values felt rather than only seen, with a separate "commit" moment at release. It suits pricing, volume and zoom controls.
5. **Contrast-aware colour picker.** It turns a picker into a design-quality tool: the ratio updates live as you drag and there is a "snap to nearest passing lightness" action. It is rare in libraries and directly useful for our audience.

### 3.4 Gap list (what the market lacks and we could own)
1. **No animated library ships a unified micro-state contract** (readOnly, loading, invalid, pressed, dragging, highlighted) across every selection control. Most cover checked and disabled only.
2. **Forced-colours support is absent** in the motion-first libraries (Animate UI, Cult UI, 21st.dev); only React Aria documents it.
3. **No shared feedback provider** for haptics and sound with opt-in, throttling and reduced-motion awareness, combined with native-switch haptics on iOS.
4. **Loading/optimistic Switch** (pending, then confirm or rollback with an error shake) is rare, and it pairs naturally with our Animated Button states.
5. **Contrast-checking and OKLCH colour picker** in a shadcn registry: none was found that combines OKLCH, alpha, eyedropper, swatches and a live contrast ratio.
6. **Rating with a real keyboard and form contract plus emoji or NPS variants**: most shadcn-style ratings are pointer-only (ReUI) or display-only.
7. **Direction-aware and draggable segmented control** with documented radio-vs-toolbar keyboard modes.
8. **Slider with histogram, detents and editable value fields** in one package.
9. **Glass variants that respect `prefers-reduced-transparency`** and forced colours.
10. **A documented "no motion on keyboard moves" policy** with tests, so it is not left to chance.
11. **Locale-aware selection** (week-start toggle groups, RTL slider direction, localised rating announcements).

### 3.5 "Done" checklist per component

**All components (baseline)**
- [ ] Built on a Base UI primitive (or our own, with an APG-conformant keyboard model)
- [ ] Data attributes for every state: hover, focus-visible, pressed, checked/indeterminate, disabled, readonly, loading, invalid (and dragging/highlighted where relevant)
- [ ] Hit area ≥24 px; ≥44 px on `pointer: coarse`, without growing the visual
- [ ] Electric-blue focus ring on `:focus-visible` only; 3:1 contrast against the off-black background
- [ ] Motion uses tokens only: tweens for feedback, springs for spatial moves; no overshoot on keyboard-driven changes
- [ ] Reduced motion: instant state change, no scale, draw or particles
- [ ] Forced colours: Highlight/ButtonBorder/GrayText mapping; state shown by shape, not colour only
- [ ] RTL mirrored where directional
- [ ] Form integration: `name`, `value`, `required`, `form`, reset support; Field validation messages wired through `aria-describedby`
- [ ] Ambient animations pause off-screen through the tempo provider
- [ ] shadcn-compatible API and registry entry; docs list the keyboard map

**Checkbox**: indeterminate (`aria-checked="mixed"`) with a dash-to-check morph; check-path draw; label click; group with select-all that derives indeterminate; readOnly blocks toggling but stays focusable.

**Radio**: fieldset/legend; roving tabindex; arrows select with wrap; Tab enters on the checked item; card variant with whole-card target and a non-colour indicator; disabled item with a reason tooltip.

**Switch**: `role="switch"` or a native `<input type=checkbox switch>` underneath (iOS haptics); thumb spring; drag-to-toggle with velocity; icon thumb; loading state (`aria-busy`, blocked input, rollback on error); `uncheckedValue`.

**Slider/Range**: arrows, PageUp/PageDown, Home/End; multi-thumb with no crossing and a minimum gap; per-thumb `aria-label` and `aria-valuetext` (formatted); `onChange` vs `onChangeEnd`; ticks and labels; value tooltip (visible on focus, not only hover); detent feedback throttled; vertical orientation; bipolar fill offset; editable number-field option.

**Segmented control**: decide and document radio mode (arrows select) or toolbar mode; shared-layout pill with a configurable `layoutId`; no pill overshoot on keyboard moves; drag variant; equal-width or content-width option; overflow behaviour on narrow screens.

**Toggle group**: `type="single" | "multiple"`; `aria-pressed` toggles; toolbar keyboard model (arrows only move focus); roving focus with `loop`; deselect-allowed flag for single mode.

**Select**: native fallback, with `appearance: base-select` progressive enhancement; typeahead (multi-character buffer, ~500 ms reset); Home/End/PageUp/PageDown; item-aligned or popover positioning; collision handling; groups and separators; placeholder vs empty value; mobile uses native or a sheet.

**Combobox/Multi-select (shipped: audit)**: chip removal with Backspace and visible removal motion; "create" row; async loading, empty and error states with `aria-live` counts; paste-to-split; max-selection limit message; virtualised long lists.

**Rating**: radiogroup or slider semantics with an announced value ("3.5 of 5"); hover preview separate from the commit (`data-highlighted`); half steps by keyboard; clear/reset; readOnly fractional display; emoji and NPS variants with text labels; particles off under reduced motion.

**Color picker**: 2D area with two-axis arrow keys and `aria-valuetext` naming the colour; hue and alpha sliders; OKLCH/HSL/hex formats with a paste parser; eyedropper only when `'EyeDropper' in window`; swatches as a listbox or radiogroup; live contrast ratio against a configurable background, with pass/fail labels; gamut warning for OKLCH; `forced-color-adjust: none` only on the swatches themselves.

---

## Sources
- Base UI Switch: https://base-ui.com/react/components/switch
- shadcn Base UI default changelog: https://ui.shadcn.com/docs/changelog/2026-07-base-ui-default
- React Aria Slider: https://react-aria.adobe.com/Slider
- React Aria ColorPicker: https://react-aria.adobe.com/ColorPicker
- WAI-ARIA APG Radio: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
- Vercel Geist Choicebox: https://vercel.com/geist/choicebox
- Animate UI: https://animate-ui.com/docs ; https://awesome.ecosyste.ms/projects/github.com%2Fimskyleen%2Fanimate-ui
- Cult UI Halo Switch: https://21st.dev/@cult-ui/components/halo-switch
- Motion Segmented Toggle: https://motion.dev/ui/components/segmented-toggle ; tutorial https://motion.dev/tutorials/react-layout-animation
- react-colorful: https://github.com/omgovich/react-colorful
- Kibo UI Color Picker: https://www.kibo-ui.com/components/color-picker
- Dice UI Rating: https://www.diceui.com/docs/components/rating
- Ark UI Rating Group: https://ark-ui.com/docs/components/rating-group
- ReUI Rating: https://reui.io/docs/components/base/rating
- WebKit HTML switch: https://webkit.org/blog/15054/an-html-switch-control/ ; Safari 18 notes https://developer.apple.com/documentation/safari-release-notes/safari-18-release-notes
- EyeDropper: https://developer.chrome.com/docs/capabilities/web-apis/eyedropper ; https://caniuse.com/mdn-api_eyedropper
- Apple WWDC25 Liquid Glass: https://developer.apple.com/videos/play/wwdc2025/323/
- Framer Liquid Glass Switch: https://www.framer.com/marketplace/components/liquid-glass-switch/
- 21st.dev segmented control: https://21st.dev/@ssicevs/components/segmented-control.md
- UI-skills ease vs spring: https://www.ui-skills.com/playbook/use-ease-not-spring-for-feedback ; Jakub K. toolbar https://jakub.kr/components/toolbar
- Star counts: https://star-history.com/radix-ui/primitives ; https://www.pkgpulse.com/guides/shadcn-ui-vs-base-ui-vs-radix-components-2026
