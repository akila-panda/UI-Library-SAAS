# Forms: style directions, award-level interactions, innovation

Research date: 2026-12-09. Method: web search and page reads only. Star counts come from index snapshots (ecosyste.ms, npm, bestofjs) and may be out of date. "Unverified" means no primary source was found in this pass. Nothing here should be copied visually; the notes cover behaviour and structure only.

Our context: animated React UI library (React, Tailwind v4, Motion, shadcn registry). Dark off-black surface, violet primary, electric-blue focus ring, Geist, motion tokens 100–700 ms with snappy, gentle and playful springs, reduced-motion support, off-screen pause. We already ship Combobox/Multi-select, Date Picker, File Upload, Stepper and an Animated Button family with loading, success and error states.

## Headline finding on awards

Form controls on their own almost never win named awards. Awards go to whole sites or apps. Awwwards keeps form *elements* in its "inspiration" library, but those listings carry no award badge. In this pass:

- **Verified:** Apple Design Award, Interaction: Crouton (2024), DREDGE and Taobao (2025); 2025 Interaction finalists include iA Writer and Mela. Red Dot 2025, Interface & User Experience Design: Liv X banking app (UXDA, Emirates NBD).
- **Conflicting:** ADA 2023 Interaction. Apple pages name Flighty, and another page names Railbound. Check Apple's official winners list before citing either.
- **Not found:** no Webby for Typeform (Typeform runs its own "Typeform Awards"; it also has a Webflow award). No Webby or Red Dot for Stripe Checkout. No FWA or CSSDA for Raycast or Linear forms. No SOTD that is specifically a form.

The award-level list below is therefore "most impressive interactions found", with the recognition stated for each.

---

## Part A — Style directions

Each direction has examples, the treatment of field, focus, validation and motion, and a verdict. Catalogued results are numbered R1–R24 and appear in full in the results table.

### 1. Minimal / editorial (Swiss, Muji restraint)
- **Examples:** Vercel Geist Input (R1) and the Vercel Web Interface Guidelines (R2). Muji's design writing (Kenya Hara's idea of "emptiness"; the essay "simple is not minimal") is a philosophy source, not a component.
- **Field:** 1px hairline border or bottom rule only. The label sits above the field and is always visible, never just a placeholder. Prefix and suffix slots are part of the field. Geist documents default, prefix/suffix, disabled, search and error variants.
- **Focus:** a visible ring on `:focus-visible` only, so pointer users are not distracted. The guidelines require that it is never obscured.
- **Validation:** inline text under the field on blur or submit, never while the user is mid-typing. The error colour also changes the border.
- **Motion:** border and ring opacity fade at about 100–150 ms. Nothing moves position.

### 2. Japanese-inspired (ma, washi grain, keylines, vertical text, hanko-red, furigana, IME)
- **Examples:** Chrome's Japanese phonetic-name autofill (R3). Write-ups on IME composition pitfalls from classmethod and dev.to (R4). Muji (above) for the idea of ma, empty space as structure.
- **Field:** generous empty space around the field. 1px keylines that may run edge to edge as a grid. An optional faint paper-grain texture on the surface, never inside the field. Vertical text (`writing-mode: vertical-rl`) suits section labels only, not inputs. A small hanko-style red square can mark required fields or a confirmed state; in our system, map that to the error or accent token rather than adding a new red.
- **Name fields:** use paired name fields, kanji plus furigana. Chrome chooses katakana or hiragana from the **label text**, not the `name` attribute, so label wording is functional.
- **IME, the critical part:** never validate, debounce-search or submit on Enter while `isComposing` is true. Read `event.nativeEvent.isComposing` on every keydown rather than trusting your own compositionstart/compositionend flag. In some browsers compositionend fires before the confirming keydown, so a manual flag lets that Enter submit the form. Safari 16 and earlier can report `isComposing=true` on the first input event after compositionend. Uncommitted text should keep its underline and must not be styled as an error.
- **Full-width:** normalise with NFKC before validating digits, postcodes and phone numbers. Accept full-width digits silently and convert them; do not reject them.
- **Motion:** slow, gentle (300–500 ms) ink-like fades. No bounce.

### 3. Glass / liquid glass
- **Examples:** Apple's Liquid Glass adoption guide and WWDC25 session 323 (R5). liquid-glass-react (R6). @avenra/liquid-glass, which ships shadcn components (R7).
- **Field:** a translucent surface with backdrop blur and a specular edge highlight. Refraction uses an SVG `feDisplacementMap`, and in practice that works only in Chromium; Safari and Firefox show no displacement. Apple's rule is that controls become glass **during interaction**: a toggle knob turns into a lens while dragged, then settles back. Apple also advises using glass sparingly on custom controls and reducing custom backgrounds behind them.
- **Focus:** a brighter rim plus the ring. Glass alone gives too little contrast to show focus.
- **Validation:** tint the rim with the error colour, and always add text.
- **Accessibility:** respect `prefers-reduced-transparency` and provide an opaque fallback. Text on glass needs a guaranteed contrast backplate.

### 4. Neumorphic / tactile
- **Examples:** ui-neumorphism (R8); @carton-org/react-neumorphism, built on Emotion and Motion (unverified activity).
- **Field:** an inset (debossed) well made from two inner shadows. The switch knob is raised.
- **Focus:** a well rendered as only an inset shadow fails WCAG 1.4.11 non-text contrast, so a real ring is required.
- **Validation:** an error text line plus a tinted edge.
- **Motion:** shadows "press in" over about 150 ms on press. Fitting our dark off-black surface means using very low-luminance shadow pairs, and that further weakens affordance. **Verdict:** use as an accent only; we should not ship neumorphism as a full theme.

### 5. Brutalist / neo-brutalist
- **Examples:** BoldKit, a shadcn-based neubrutalism library (R9); voidUI, MIT, with Input and Switch across 10 themes (R10); Brutx, which is MIT and built on Radix.
- **Field:** a thick 2–3px solid border, a hard offset shadow with no blur (for example 4px 4px), and a square or small radius. Labels are mono or bold uppercase.
- **Focus:** the shadow offset grows or shifts, and the field translates by (−2px, −2px). A hard, immediate move, under 100 ms or a snappy spring.
- **Validation:** a blunt error block below the field with a solid fill.
- **Motion:** the press removes the offset by translating into the shadow, so the element feels physically pushed.

### 6. Retro / Y2K (terminal, pixel, console)
- **Examples:** NES.css, MIT, about 20k stars (R11); 8bitcn, a shadcn-based retro set that claims accessibility (R12); RetroUI (`pixel-retroui`), BSD-3.
- **Field:** a pixel border made from stepped box-shadows or `border-image`. The terminal variant puts a `>` prompt prefix before a block caret.
- **Focus:** the caret blinks with `steps()` timing, not easing. Inverse video (swapped foreground and background) marks focus.
- **Validation:** a `[ERR]` prefixed line.
- **Motion:** stepped easing; type-on reveals for help text. Reduced motion stops the caret blink, which also helps WCAG 2.2.2.

### 7. Skeuomorphic / physical (dials, weighted sliders)
- **Examples:** react-knob-headless, MIT, about 60 stars, ARIA slider pattern (R13); react-dial-knob, MIT, SVG skins (R14); GoogleChromeLabs input-knob, a web component (activity unverified).
- **Field and controls:** knobs are drags mapped to value, with vertical drag as the standard in audio software. Arrow keys change the value; Shift plus an arrow takes fine steps. Detents snap to marks. Weighted sliders lag slightly behind the pointer using a spring with mass.
- **Focus:** a ring around the knob plus a value readout.
- **Motion:** a heavy spring (high mass, moderate damping). At detents, a short scale tick and optional haptic or sound.

### 8. Playful / organic (blobs, hand-drawn, wobble)
- **Examples:** wired-elements, MIT, about 10.5k stars, hand-drawn sketchy inputs (R15); Codrops Text Input Effects, especially the variants with SVG path morphs (R16).
- **Field:** a rough outline that is re-rendered with a new random seed on focus, so the line "redraws". A blob-shaped focus fill.
- **Validation:** a wiggle shake of ±4px with 3 oscillations under a playful spring, plus text. The shake must be disabled under reduced motion.
- **Motion:** the playful spring tier (low damping), used sparingly and only on state changes, never while the user types.

### 9. Futuristic / sci-fi (HUD, neon, data-dense)
- **Examples:** Arwes, MIT, about 7.2k stars (R17). It animates frames, text decipher effects and sound effects; it does not support React strict mode or RSC, and its development continues on a `next` branch.
- **Field:** corner brackets instead of a full border. Frame lines draw on focus via `stroke-dashoffset`. A mono readout of validation state such as `VALID // 12 CHARS`.
- **Focus:** a neon glow uses the focus token plus a short scanline sweep.
- **Validation:** text "deciphers" into the error message. Under reduced motion, show the final text immediately.
- **Verdict:** learn the frame-draw choreography, but avoid the dependency, because of the strict-mode incompatibility.

### 10. Luxury / high-contrast (dark premium, gold, serif)
- **Examples:** no open-source component sets found. Seen on luxury e-commerce checkouts; no specific site was verified in this pass.
- **Field:** bottom rule only, a serif label in small caps with wide letterspacing, and very large spacing.
- **Focus:** a hairline rule animates width from the centre outward over about 400 ms, with gentle easing. A metallic accent appears only on the active rule; in our system, use the primary token.
- **Validation:** quiet italic error text, with no red fill.
- **Motion:** slow, gentle, never springy.

### 11. Scandinavian / warm
- **Examples:** no component libraries found. Use direction-level guidance only.
- **Field:** soft radius (10–14px), a warm neutral surface, a filled background instead of a border, and a large tap target.
- **Focus:** the background lightens and the ring appears.
- **Validation:** friendly copy with an icon.
- **Motion:** gentle springs.

### 12. Fintech precision
- **Examples:** Stripe's published checkout guidance (R18): numeric keyboards via `inputmode`, format-as-you-type for card and expiry, autofill, saved-card recall through Link. No award was found. Also Liv X (Red Dot 2025, R19).
- **Field:** `font-variant-numeric: tabular-nums` so digits do not jitter as they change. Grouped number formatting. Currency prefix inside the field. The card brand is detected and its icon morphs in.
- **Focus:** crisp, with no glow.
- **Validation:** Luhn and expiry checks on blur. Format live, never block keystrokes. Lock icons and "secured by" text are trust signals that sit outside the field.
- **Motion:** minimal, 100–200 ms. A number ticker may animate amount changes.

### 13. Regional conventions (RTL, Indic and CJK input, addresses, dates, phones)
- **Examples:** React Aria DateField (R20): 13 calendar systems, locale numbering systems, RTL segment-order fixes (time segments had rendered MM:HH), and DateInput must be `display: inline`, `inline-block` or `block` to order correctly in RTL. react-phone-number-input, MIT, built on libphonenumber-js (R21). Google libaddressinput for address formats (its licence was not confirmed in this pass). IME handling is covered under item 2.
- **Rules:**
  - Use logical properties (`ps`/`pe`, `start`/`end`) everywhere.
  - Mirror chevrons and progress direction, but never phone numbers, which are LTR inside RTL. Wrap them with `dir="ltr"` and give the input `unicode-bidi: plaintext`.
  - Choose address field order and labels per country: postcode first in Japan; "prefecture", "state" or "province" as appropriate.
  - Do not split names into first/last for every locale.
  - Accept native-digit input (Arabic-Indic, Devanagari) and normalise it.
  - Indic scripts depend on the OS IME and transliteration, so apply the same composition-safe validation as for Japanese.

---

## Part B — Award-level interactions (recognition stated honestly)

| Item | Recognition | What is exceptional |
|---|---|---|
| Crouton (recipe app) | ADA 2024 Interaction (verified) | Fast capture flows with very low input friction (from Apple's description; detailed interaction not read first-hand) |
| DREDGE | ADA 2025 Interaction (verified) | Tactile, game-like input feel across devices; a reference for weighted, physical feedback |
| Taobao (visionOS) | ADA 2025 Interaction (verified) | Spatial, gesture-first selection and comparison of items |
| iA Writer | ADA 2025 Interaction finalist (verified) | Focus mode and syntax-aware typing; the gold standard for a calm, editorial text field |
| Flighty | ADA 2023 Interaction (sources conflict) | Dense, glanceable data and live state transitions; fintech-like precision |
| Liv X banking | Red Dot 2025, Interface & UX (verified via agency and Red Dot pages) | Clarity of flows; jury cited "exceptional clarity" |
| Apple Liquid Glass controls | Platform design, not an award | Controls morph into a lens during interaction and settle on release |
| "No peeking" login (dsenneff, CodePen) | Awwwards inspiration listing, no award | A mascot covers its eyes when the password field is focused; state-driven SVG character |
| Codrops Text Input Effects | Widely cited; no award verified | About 20 label and border choreographies for focus/filled states, done with pure CSS |
| Stripe Checkout fields | No award found | Format-as-you-type, brand detection, inline Luhn validation; the reference for trust |

Other Awwwards form elements that were listed but not read in depth (none carries an award badge): Downstream input field (Wondermake), Wickside register-interest form (Society Studios), Resn "Summer Holidays Dates Form", One Shared House survey (Anton & Irene).

---

## Part C — Innovative interactions not yet shipped as library components

- **Haptic springs:** web-haptics (lochie, R22) offers presets including success, nudge, error and buzz. On Android it uses `navigator.vibrate`. On iOS it relies on Safari's hidden `<input type="checkbox" switch>` toggling the Taptic Engine, available from Safari 17.4. One third-party README claims Apple patched this in iOS 26.5 (unverified), so treat haptics as progressive enhancement only.
- **Sound cues:** use-sound, MIT, Howler-based, which the author calls "semi-maintained"; a maintained fork exists as `@mrmartineau/use-sound` (R23). Sound must be off by default or behind a user toggle, short (under 150 ms), never the only channel, and quieter for errors.
- **Shader and glass fields:** SVG displacement or WebGL lens over the field (R6, R7). Chromium only for true refraction.
- **Physics:** spring-loaded validation shake, magnetic snapping on sliders, weighted dial inertia, and a stepper whose numbers roll on a spring. Motion springs already support all of these.
- **AI-assisted fields:** Chrome's built-in Writer and Rewriter APIs were in a joint origin trial as of October 2025 (R24), and the Prompt API's web status is unclear. Patterns: ghost-text completion accepted with Tab, a "rewrite" action inside textareas, smart defaults inferred from earlier answers. These need server fallbacks.
- **Voice input:** Web Speech API with on-device recognition. Chrome desktop has it (about 60 MB per language pack, `processLocally`). Edge 148 ships it. Android and ChromeOS did not support on-device recognition as of May 2026. Firefox is still at intent-to-prototype. A mic button inside the field needs a clear recording state and a visible transcript before anything is committed.
- **Gesture input:** drag-to-set numbers (scrubbable labels, as in design tools), swipe-to-confirm, long-press for detail. Each needs a keyboard equivalent.

---

## Results table (24)

| # | Name / URL | Licence | Stars / activity | Award | Contains | Learn | Verdict |
|---|---|---|---|---|---|---|---|
| R1 | Geist Input — https://vercel.com/geist/input | Proprietary docs (reference only) | n/a | none | default, prefix/suffix, disabled, search and error variants | Slot structure; restraint | **strong** |
| R2 | Vercel Web Interface Guidelines — https://github.com/vercel-labs/web-interface-guidelines | Repo licence unverified | active | none | rules: `:focus-visible` ring, never-obscured focus, and others | Use as an a11y checklist for every style | **strong** |
| R3 | Chrome Japanese phonetic autofill — https://developer.chrome.com/blog/japanese-phonetic-name-autofill | Docs | 2025 | none | label-text-driven kana choice | Label copy is functional | **strong** |
| R4 | React IME pitfalls — https://dev.classmethod.jp/en/articles/react-ime-composition-pitfalls/ | Article | 2025 | none | Enter-submit and debounce bugs; `isComposing` per event | Make every field composition-safe | **strong** |
| R5 | Apple, Adopting Liquid Glass — https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass | Docs | 2025 | platform | controls become glass during interaction; use glass sparingly; reduce-transparency | Behaviour model for a glass variant | **strong** |
| R6 | liquid-glass-react — https://github.com/rdev/liquid-glass-react | Unverified (check repo) | about 12k weekly npm downloads | none | refraction, chromatic aberration, elasticity props | Displacement-map technique; Chromium-only caveat | **okay** |
| R7 | @avenra/liquid-glass — https://dev.to/devsam7t3/introducing-avenraliquid-glass-ios-style-liquid-glass-for-the-web-4bnj | Open source (licence unverified) | new | none | React and shadcn components | Registry packaging precedent | **okay** |
| R8 | ui-neumorphism — https://github.com/akaspanion/ui-neumorphism | MIT | 50+ components; activity unverified | none | runtime theme variables | Inset and outset shadow pairs | **skip** (contrast; light-first) |
| R9 | BoldKit — https://github.com/ANIBIT14/boldkit | Open source (licence unverified) | listed on bestofjs | none | Input and Switch on shadcn | Hard-shadow press mechanics | **okay** |
| R10 | voidUI — https://github.com/jiji262/voidui | MIT | unverified | none | Input and Switch; 10 themes in light and dark | Theme-token approach to brutalism | **okay** |
| R11 | NES.css — https://github.com/nostalgic-css/NES.css | MIT | about 20.3k stars | none | pixel inputs, radios, checkboxes | Pixel border technique | **okay** (CSS only) |
| R12 | 8bitcn — https://github.com/theorcdev/8bitcn-ui | Unverified | Vercel OSS programme (Product Hunt) | none | retro Input and Textarea on shadcn | Proof that a shadcn "skin" registry sells | **okay** |
| R13 | react-knob-headless — https://github.com/satelllte/react-knob-headless | MIT | about 60–65 stars; v0.4.0 | none | headless knob, ARIA slider, drag and keyboard | Accessible dial model | **strong** |
| R14 | react-dial-knob — https://www.npmjs.com/package/react-dial-knob | MIT | unverified | none | 5 SVG skins, controlled | Skinning structure | **okay** |
| R15 | wired-elements — https://github.com/rough-stuff/wired-elements | MIT | about 10.5–10.8k stars | none | sketchy input, search input, toggle and others | Seeded redraw on state change | **strong** (as idea) |
| R16 | Codrops Text Input Effects — https://tympanus.net/codrops/2015/01/08/inspiration-text-input-effects/ | MIT per Codrops demo licence; README "free for personal or commercial use" | 2015, idle | none verified | about 20 focus/filled label choreographies | A catalogue of label motions to re-express with tokens | **strong** |
| R17 | Arwes — https://github.com/arwes/arwes | MIT | about 7.2k stars; last push Feb 2025 | none | frames, decipher text, SFX | Frame-draw choreography | **okay** (no strict mode) |
| R18 | Stripe checkout UI guidance — https://stripe.com/resources/more/credit-card-checkout-ui-design | Docs | current | none found | inputmode, live formatting, autofill | Fintech field rules | **strong** |
| R19 | Liv X (UXDA) — https://theuxda.com/blog/uxda-triumphs-again-red-dot-2025-liv-x-innovative-lifestyle-banking | Case study | 2025 | Red Dot 2025 | banking app UI | Evidence that clarity wins | **okay** (not inspectable) |
| R20 | React Aria DateField i18n — https://react-aria.adobe.com/blog/rtl-date-time | Apache-2.0 (React Spectrum) | very active | none | 13 calendars, numbering systems, RTL segment fixes | Benchmark for our Date Picker | **strong** |
| R21 | react-phone-number-input — https://github.com/catamphetamine/react-phone-number-input | MIT | widely used | none | country select, libphonenumber formatting | Phone pattern and LTR-in-RTL handling | **strong** |
| R22 | web-haptics — https://github.com/lochie/web-haptics | Unverified | 2025–26 | none | presets; iOS switch trick; Android vibrate | Haptics as an optional channel | **okay** (fragile on iOS) |
| R23 | use-sound — https://github.com/joshwcomeau/use-sound | MIT | "semi-maintained"; maintained fork exists | none | sprite and volume options | Opt-in sound cue API | **okay** |
| R24 | Chrome built-in AI (Writer/Rewriter) — https://developer.chrome.com/docs/ai/built-in-apis | Docs | origin trial | none | on-device rewrite and generate | AI field affordances with fallback | **okay** |

Not readable or not verified in this pass: Awwwards "inspiration" item details beyond tags; the Red Dot Living Bank page (mostly a video embed); the Geist focus-ring CSS (only third-party extractions were found); the libaddressinput licence.

---

## FINISH 1 — Recipes per style, using our tokens

Token names are illustrative: `primary` (violet), `ring` (electric blue), `surface`/`muted`, durations 100–700 ms, springs `snappy`/`gentle`/`playful`. In every recipe, reduced motion turns movement into a 100 ms opacity fade, and the focus ring always uses the ring token on `:focus-visible`.

1. **Minimal/editorial.** Field: transparent background, 1px `border` hairline, label above in Geist medium 13px, helper text below. Focus: border goes to `ring` and a 2px ring fades in over 120 ms; no movement. Switch: hairline track; the thumb moves on `snappy`; on state the track fills `primary` over 150 ms. Submit: solid `primary`, no shadow; press scales to 0.98 on `snappy`; the existing loading/success states use opacity and width morph only.
2. **Japanese-inspired.** Field: large vertical spacing (2× our default gap), keyline grid borders shared between fields, optional 2% grain on the page surface. Labels can carry a furigana sub-label. Focus: keyline thickens 1→2px over 300 ms with `gentle` easing. Validation waits for composition to end; the error mark is a small solid square in the error token. Switch: square-cornered track; the thumb moves on `gentle` with no overshoot. Submit: outlined, with fill wiping in from the inline-start over 400 ms on hover; the success state stamps a square seal by scaling 1.1→1 on `gentle`.
3. **Glass.** Field: `surface/60` with backdrop blur 12–16px, a 1px inner top highlight, and an opaque fallback under `prefers-reduced-transparency`. Focus: rim brightens plus the `ring`; text sits on a guaranteed-contrast plate. Switch: while dragging, the thumb scales to 1.15 and becomes a lens (displacement in Chromium only), then settles on `gentle`. Submit: glass pill with a `primary` tint; the specular highlight follows the pointer; this is paused off-screen and disabled under reduced motion.
4. **Neumorphic/tactile.** Field: inset well with two inner shadows tuned for off-black, plus a 1px `border` kept for contrast. Focus: `ring` is mandatory. Switch: raised thumb with an outer shadow pair; while held it sinks with a shadow swap over 150 ms. Submit: raised, sinking to inset on press on `snappy`; loading is a sunken state.
5. **Brutalist.** Field: 2px solid border in the foreground colour, 0–4px radius, hard 4px offset shadow in `primary`, mono label. Focus: translate(−2px, −2px) with the shadow growing to 6px on `snappy`, plus `ring`. Switch: square thumb that slams across on `snappy` with no overshoot; ON/OFF text inside the track. Submit: press translates into the shadow (shadow goes to 0) over 80–100 ms; the error state shows a solid error-colour block with an uppercase message.
6. **Retro/terminal.** Field: mono font, `>` prefix, block caret blinking with `steps(1)` timing (stops under reduced motion), stepped pixel border. Focus: inverse video on the label. Switch: two-state pixel toggle that jumps in 2 steps of 50 ms. Submit: `[ ENTER ]` label; loading is a spinner made of `|/-\` frames; success types "OK" in by character over 300 ms.
7. **Skeuomorphic/physical.** Field: slightly recessed with an inner shadow, mono numeric value. Knob and slider: drag on `gentle` with raised mass; detents snap on `snappy` with an optional haptic; Shift gives fine steps; ARIA slider pattern. Switch: a lever-like thumb with a 2px overshoot on `playful`. Submit: a physical key; press translateY 2px over 100 ms, and release springs back on `snappy`.
8. **Playful/organic.** Field: rough or blob outline that redraws with a new seed on focus over 300 ms; large radius. Validation shakes ±4px on `playful`, which becomes a fade under reduced motion. Switch: blob thumb that stretches along the track while moving (scaleX 1.3) on `playful`. Submit: wobble on hover, under 2°; success triggers a 400 ms confetti burst that respects off-screen pause and reduced motion.
9. **Futuristic/HUD.** Field: corner brackets only; on focus the full frame draws via `stroke-dashoffset` over 350 ms; glow in the `ring` colour; a mono status readout underneath. Error text deciphers over 300 ms, and shows instantly under reduced motion. Switch: segmented bar fill with a scanline sweep over 250 ms. Submit: outlined in `primary`, with a corner-bracket draw on hover; loading is a progress bar of ticks.
10. **Luxury.** Field: bottom rule only; small-caps label with wide tracking; serif allowed only for labels (body stays Geist). Focus: rule grows from the centre over 400–500 ms on `gentle`. Switch: thin track; the thumb glides over 400 ms on `gentle`; the ON state is shown by a `primary` hairline only. Submit: full-width outlined button; on hover the fill rises over 500 ms; no spring overshoot.
11. **Scandinavian/warm.** Field: filled `muted` background, 12px radius, no border until focus, large 48px height. Focus: background lightens plus `ring`. Switch: soft, large thumb on `gentle`. Submit: soft-filled `primary` with friendly copy; success shows a check that draws over 300 ms.
12. **Fintech precision.** Field: tabular numbers, inline currency prefix, live grouping and formatting, brand icon cross-fading over 150 ms, validation on blur, compact 36px height. Switch: small, crisp, on `snappy`, with a text state label beside it. Submit: shows the amount ("Pay $120.00"); loading keeps the width fixed; success morphs to a check on `snappy`; a lock and trust line sit below.
13. **Regional.** Fields use logical properties. Phone and IBAN inputs are always LTR with `unicode-bidi: plaintext`. Address field order follows a country schema. Date segments follow the locale order. Validation is composition-safe and accepts native digits. The switch thumb direction mirrors in RTL (ON = inline-end). Submit arrow icons mirror in RTL. Motion directions (slide-ins) follow the inline direction.

## FINISH 2 — Award-level list: top 10 interactions

1. **Liquid Glass control morph** (Apple, platform). A control becomes a refracting lens only while touched, so the material reads as a response to input, not decoration.
2. **Format-as-you-type payment fields** (Stripe, no award). Trust comes from instant structure: grouping, brand detection, and errors only on blur.
3. **iA Writer focus mode** (ADA 2025 Interaction finalist). Everything except the current sentence fades; the input itself becomes the interface.
4. **"No peeking" login mascot** (CodePen by dsenneff; Awwwards inspiration listing, no award). State-driven character animation tied to which field has focus; empathetic and memorable.
5. **DREDGE tactile input** (ADA 2025 Interaction). Weighted, physical feedback consistent across devices; a model for detents and springs.
6. **Taobao visionOS comparison** (ADA 2025 Interaction). Gesture-first selection with spatial side-by-side; a model for multi-select comparison.
7. **Crouton capture flows** (ADA 2024 Interaction). Very low friction for entering structured data.
8. **Codrops label choreographies** (no award). About 20 distinct focus/filled transitions show how much character a label move alone can carry.
9. **wired-elements seeded redraw** (about 10.5k stars). A hand-drawn outline that re-sketches on state change; playful without bounce.
10. **Arwes frame-draw and decipher** (about 7.2k stars). Draw-on borders plus decipher text give strong sci-fi theatre, and the pattern is reusable for any HUD style.

## FINISH 3 — Top 8 innovative ideas

| Idea | Feasibility | Accessibility note |
|---|---|---|
| Composition-safe field core: an `isComposing`-aware validation, Enter and debounce hook shipped in every input | **easy** | Pure correctness win for Japanese, Chinese, Korean and Indic users; no downside |
| Spring-physics knob and weighted slider (headless ARIA slider plus a Motion spring with detents) | **medium** | Must use the ARIA slider pattern, arrow and PageUp/PageDown keys, a visible value, and no inertia under reduced motion |
| Liquid-glass variant (backdrop blur plus SVG displacement in Chromium, blur-only elsewhere) | **medium** | Honour `prefers-reduced-transparency` and contrast plates; never rely on glass for focus |
| Haptic and sound cue layer (`useFeedback`: vibrate, iOS switch trick, short audio sprites) tied to success, error and detent | **medium** | Off by default or user-toggled; never the only channel; iOS trick may break (claimed patched in 26.5, unverified) |
| AI ghost-text and rewrite field (Chrome Writer/Rewriter when present, server fallback) | **medium** | Announce suggestions with `aria-describedby` or a live region; Tab to accept must not trap focus; Esc dismisses; never auto-commit |
| Scrubbable numeric label (drag the label horizontally to change the value, as in design tools) | **easy** | Keyboard arrows on the input remain primary; pointer-only extra; cursor affordance and announced value |
| Voice dictation button inside the field (Web Speech, on-device where available) | **hard** | Clear recording state, permission prompts, a transcript preview before commit; on-device support is missing on Android and ChromeOS |
| Style "skins" as registry layers (one accessible field core, per-style token packs: brutalist, HUD, luxury, terminal) | **medium** | Each skin must pass 1.4.11 non-text contrast and keep the shared focus ring; the shake and decipher effects need reduced-motion paths |

## Top gaps in our library

1. No composition/IME-safe input core (Enter, debounce and validation during composition).
2. No knob/dial or weighted slider control.
3. No locale-aware address and phone fields, or RTL handling for LTR data.
4. No optional feedback channel (haptic or sound) tied to motion tokens.
5. No style-skin system. Only one visual voice ships, while competitors (8bitcn, BoldKit) sell skins on shadcn.
