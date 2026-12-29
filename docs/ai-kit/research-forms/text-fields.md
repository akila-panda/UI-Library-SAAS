# Research: text fields and secrets

Covers Text Input / Smart Field, Textarea, Tags input, Password and Input OTP.
Researched 2026-12-09 using web search and page reads only.

Our context: an animated React UI library (React, Tailwind v4, Motion, shadcn registry). It uses a dark off-black UI, a violet primary, an electric-blue focus ring and the Geist font. Motion uses tokens only: 100–700 ms, with snappy, gentle and playful springs. Reduced motion is supported and animation pauses off-screen. We already ship Combobox/Multi-select, Date Picker, File Upload, Stepper, the Animated Button family, motion tokens and a tempo provider.

## Method and limits (read first)

- **Pages I read:** the input-otp README, the Base UI OTP Field docs, the React Aria TextField docs, the Ark UI Tags Input and Password Input docs, and the GOV.UK Character Count guidance. I also used search summaries for MDN and Chrome WebOTP, `field-sizing` (web.dev Baseline June 2026), Apple `passwordrules`, NIST SP 800-63B rev 4, zxcvbn-ts, Emblor, Aceternity, Cult UI, Origin UI, 21st.dev entries, and Baymard and Smashing on inline validation.
- **Pages I could not read:**
  - Material 3 text field guidelines (m3.material.io): only the page title came back.
  - Rauno's "Vanish input" craft page: it shows no behaviour description in text.
  - Animate UI docs: the page lists no input, OTP or password components, so I cannot say whether they exist.
- **Product sites I did not read:** Stripe, Linear, Vercel, Raycast, Resend, Supabase app, Cal.com, Mercury, Notion, Attio, Apple, Airbnb, Revolut and Arc. Their sign-in and OTP flows sit behind auth or are not readable as text. Where this report mentions a "common product pattern", it is general industry behaviour, not a verified claim about any one company. Treat it as **unverified**.
- **Mobbin, Page Flows, Awwwards and Dribbble:** I did not read them (login walls or image-only content). **No awards were verified** for any result below. Every award field reads "none found / unverified".
- **Licences:** where a docs page did not state a licence, I give the licence from the project's repo as I know it and mark it "(repo; not re-verified this session)".
- **Copying:** no links below point to copied company code or hosted proprietary fonts. Everything here describes behaviour and structure, not visuals to clone.

---

## Results (22)

### 1. input-otp (Guilherme Rodz)
- **URL:** https://github.com/guilhermerodz/input-otp
- **Licence:** MIT. **Stars:** about 3.3k, with 530 commits. The README shows no release date. **Award:** none found.
- **Contents:**
  - It is built on a single real `<input>` with visual slots drawn on top.
  - Props: `maxLength` (required), `render(slots)` or `children` (each slot gets `char`, `placeholderChar`, `isActive` and `hasFakeCaret`), `value`/`onChange(string)`, `onComplete`, `pattern`, `placeholder`, `pasteTransformer`, `pushPasswordManagerStrategy` (`'increase-width'` | `'none'`), `textAlign`, `inputMode` (default numeric), `containerClassName`, `noScriptCSSFallback` and `nonce`.
  - Paste works on the real input, including a partial paste into the middle of a code. Paste is handled manually on iOS.
  - It detects password-manager badges and widens the input by 40px behind a clip-path, so the layout does not shift.
  - The native caret is transparent, and the slot draws a fake caret. Collapsed selections are rewritten to one-character ranges.
- **Validation:** `pattern` gates which changes are accepted. There is no built-in error state; you style the slots yourself.
- **Learn:**
  - A single input is the only setup that reliably gets SMS autofill (`autocomplete="one-time-code"`), native undo, select-all and a single tab stop.
  - Our animation layer (per-char pop, wave, shake) belongs in the slot renderer, never in the input mechanics.
- **Verdict: strong.** Use it as the engine, or copy its architecture. shadcn's InputOTP already wraps it.

### 2. Base UI — OTP Field
- **URL:** https://base-ui.com/react/components/otp-field
- **Licence:** MIT (repo; not re-verified this session). **Version:** v1.9.0 per the docs. **Award:** none found.
- **Parts:** `OTPField.Root`, `OTPField.Input` (one `<input>` per slot) and `OTPField.Separator` (a divider screen readers can reach).
- **Root props:**
  - `length`, `value`/`defaultValue`/`onValueChange` (reports a reason such as `'input-paste'`)
  - `validationType`: `numeric`, `alpha`, `alphanumeric` or `none`
  - `normalizeValue`, `onValueComplete`, `onValueInvalid` (receives the rejected attempt)
  - `autoSubmit`, `autoComplete` (default `one-time-code`), `mask`, `inputMode`, `disabled`, `readOnly`, `required`
- **Data attributes:** `data-complete`, `data-filled` (per slot), `data-invalid`, `data-valid`, `data-dirty`, `data-touched` and `data-focused`. Valid and invalid need `Field.Root`.
- **Learn:**
  - `onValueInvalid` with the attempted string is an ideal hook for a "rejected character" micro-shake.
  - `data-complete` is the hook for a completion wave.
  - `autoSubmit` and `mask` are table-stakes props.
  - We theme shadcn on Base UI elsewhere, so this matches our stack.
- **Caveat:** it uses one input per slot, whereas input-otp uses a single input. Test SMS autofill on iOS before choosing it.
- **Verdict: strong.** Model our API vocabulary on it.

### 3. React Aria — TextField
- **URL:** https://react-aria.adobe.com/TextField
- **Licence:** Apache-2.0 (repo; not re-verified this session). **Award:** none found.
- **Props:**
  - `label`, `description`, `errorMessage` (a string, or a function of `ValidationResult`)
  - `value`/`defaultValue`, `isRequired`, `isDisabled`, `isReadOnly`, `type`, `minLength`/`maxLength`/`pattern`
  - `validate`, `validationBehavior` (`native`, the default, blocks submit via constraint validation; `aria` marks fields invalid without blocking), `isInvalid` for real-time checks
  - `inputMode`, `enterKeyHint`, `autoComplete`
- **Errors and descriptions:** `FieldError` shows the error, and a description slot holds help text. Render props expose `isFocusWithin`, `isInvalid` and `isDisabled`. Data attributes such as `data-focused` and `data-disabled` are used in styling.
- **Learn:** the split between native and aria validation, `validate` returning a message, and server errors merged via the form. That is the validation contract we should copy.
- **Verdict: strong.** It is the reference for the field a11y wiring (`aria-describedby` and `aria-errormessage`).

### 4. Ark UI — Tags Input
- **URL:** https://ark-ui.com/docs/components/tags-input
- **Licence:** MIT (repo; not re-verified this session). **Award:** none found.
- **Props:**
  - `addOnPaste`, `delimiter` (a string or RegExp, which also splits pasted text), `max`
  - `allowOverflow` (sets `data-invalid` instead of blocking), `editable` (Enter or double-click edits a tag in place)
  - `validate` (for example, no duplicates), `blurBehavior` (`add` | `clear`), `onValueInvalid`
- **Keyboard:**
  - ←/→ moves between tags when the caret is at the start.
  - Backspace first focuses, then deletes the last tag. Delete removes the focused tag.
  - Enter edits the focused tag.
- **Data attributes:** `data-invalid`, `data-readonly`, `data-disabled`, `data-focus`, `data-empty` and per-item `data-highlighted`.
- **Learn:** this is the most complete published tags-input contract. Two-step Backspace (highlight, then delete) is the key anti-frustration detail.
- **Verdict: strong.** Copy the state machine semantics.

### 5. Ark UI — Password Input
- **URL:** https://ark-ui.com/docs/components/password-input
- **Licence:** MIT (repo; not re-verified this session). **Award:** none found.
- **Parts:** Root, Label, Control, Input, VisibilityTrigger and Indicator.
- **Props:** `visible`/`defaultVisible`/`onVisibilityChange`, `autoComplete` (`current-password` | `new-password`), `ignorePasswordManagers` (1Password, LastPass, Bitwarden, Dashlane and Proton Pass only), and `data-state` of `visible` or `hidden`.
- **Not included:** there is no built-in strength meter (the docs example uses `check-password-strength`), and caps-lock handling is not mentioned. The docs also spell the prop inconsistently (`ignorePasswordManager` vs `ignorePasswordManagers`).
- **Learn:** keep visibility as controlled state with a data attribute, which makes the eye-icon morph trivial. Strength, caps lock and the requirements checklist are our chance to beat it.
- **Verdict: okay.** It gives a solid base and leaves the gaps for us to fill.

### 6. Emblor (JaleelB)
- **URL:** https://github.com/JaleelB/emblor
- **Licence:** not verified this session. **Stars:** not verified. **Award:** none found.
- **Contents:**
  - It is a shadcn-based `TagInput` with autocomplete (`enableAutocomplete` and suggestions) built on Input, Popover and Command.
  - It adds drag-and-drop reordering, custom delimiters, tag limits, validation, and react-hook-form/zod integration.
  - A separate fork, `emblor-maintained`, exists on npm, which suggests upstream activity has slowed (unverified).
- **Learn:** autocomplete and reordering are expected in a shadcn-flavoured tags input. Our Combobox/Multi-select could supply the suggestion layer.
- **Verdict: okay.** Use it to check feature parity, not as a dependency.

### 7. zxcvbn-ts
- **URL:** https://github.com/zxcvbn-ts/zxcvbn
- **Licence:** MIT. **Stars:** roughly 0.9k–1.2k; aggregator snapshots conflict and I could not confirm the live count. **Award:** none found.
- **Contents:**
  - A TypeScript rewrite of Dropbox's zxcvbn (MIT, about 15k stars).
  - It estimates guess entropy into a 0–4 score with feedback (warning plus suggestions) and offers language dictionaries as separate packages.
- **Learn:**
  - A strength meter should be driven by a pattern-aware estimator, not by character-class counting.
  - Lazy-load the dictionaries (they are large) on first focus of a `new-password` field.
- **Verdict: strong.** Make it the default adapter behind a pluggable `estimateStrength` prop.

### 8. NIST SP 800-63B rev 4 (password section)
- **URL:** https://pages.nist.gov/800-63-4/sp800-63b/passwords
- **Licence:** US government publication. **Award:** not applicable.
- **Rules relevant to the UI:**
  - Verifiers SHALL NOT impose composition rules such as mixed character types (quoted from the NIST page via search).
  - Secondary sources add: check passwords against a blocklist of compromised or common passwords, allow paste and password managers, and support at least 64 characters. A 15-character minimum applies when a password is the only factor; verify that figure in the primary text before citing it.
- **Learn:** a classic "1 uppercase, 1 symbol" checklist conflicts with current guidance.
  - Our requirements checklist should default to length plus "not a known breached password" plus "not similar to your email".
  - Composition rules should stay configurable but off by default.
  - Never block paste.
- **Verdict: strong.** This is a policy anchor, and it doubles as a docs talking point.

### 9. Apple `passwordrules` attribute and Password Rules Validation Tool
- **URLs:** https://developer.apple.com/password-rules and https://developer.apple.com/documentation/safari-developer-tools/autofill
- **Licence:** Apple docs, used as reference only. **Award:** none found.
- **Contents:**
  - `passwordrules="minlength: 12; required: lower; required: upper; required: digit; allowed: [-().&@?'#,/&quot;+];"` lets Safari and iOS generate a compliant strong password.
  - The attribute is not standardised, and Mozilla is reported sceptical of it.
- **Learn:** our `requirements` prop should serialise itself into `passwordrules`. One source of truth then feeds the checklist UI, our "Generate" button and Safari's generator.
- **Verdict: strong.** It is a cheap differentiator that nobody wires up automatically.

### 10. WebOTP API (MDN and Chrome for Developers)
- **URLs:** https://developer.mozilla.org/en-US/docs/Web/API/WebOTP_API and https://web.dev/articles/sms-otp-form
- **Licence:** docs CC-BY / Apache (MDN and web.dev standard terms). **Award:** not applicable.
- **Contents:**
  - The call is `navigator.credentials.get({ otp: { transport: ['sms'] }, signal })`, which resolves to an `OTPCredential.code`.
  - The SMS must end with `@domain #code`. It needs HTTPS and the same device, and works in iframes from Chrome 91 via the `otp-credentials` permissions policy.
  - Only Chromium implements the API. Safari uses the same SMS format through `autocomplete="one-time-code"`.
  - Abort the request with an AbortController when the user submits manually.
- **Learn:** an optional `webOtp` prop that feature-detects, calls the API on mount, and aborts on unmount or submit. Pair the arrival of an autofilled code with a distinct "filled by device" animation (see interaction #2).
- **Verdict: strong.**

### 11. CSS `field-sizing: content`
- **URLs:** https://developer.chrome.com/docs/css-ui/css-field-sizing and https://web.dev/blog/baseline-digest-jun-2026
- **Licence:** docs. **Award:** not applicable.
- **Support:** Baseline Newly available as of June 2026: Chrome and Edge 123, Firefox 152, Safari 26.2.
- **Caveats:** the placeholder counts as content, so a long placeholder sizes the field. Always clamp with `min-height`/`max-height` (or `min-width`/`max-width` for inputs).
- **Learn:**
  - Autosize textareas and inputs can now use zero-JS CSS, with a JS `ResizeObserver` fallback for older browsers.
  - Animate height changes only through a gentle spring on a wrapper. Animating the textarea's own height fights `field-sizing`.
- **Verdict: strong.**

### 12. GOV.UK Design System — Character Count
- **URL:** https://design-system.service.gov.uk/components/character-count/
- **Licence:** MIT for the code, OGL for the content (repo; not re-verified this session). **Award:** none found this session.
- **Behaviour:**
  - The count can stay hidden until a threshold (for example, 75% of the limit) is reached.
  - Screen readers hear the count once typing pauses, not on every keystroke (a 2022 fix stopped double announcements).
  - Typing over the limit is allowed (paste first, then trim), with a red border only when over.
  - It offers a word-count mode, and notes that emoji and non-Latin text can be miscounted.
  - Tested with 17 users, including disabled users, in 2017.
- **Learn:**
  - Never hard-truncate with `maxLength` on long text.
  - Debounce the live region by about 1 s after typing pauses.
  - Count grapheme clusters with `Intl.Segmenter`, which fixes the emoji miscount GOV.UK flags.
- **Verdict: strong.** It is the a11y reference for counters.

### 13. Baymard and Smashing Magazine — inline validation
- **URLs:** https://baymard.com/blog/inline-form-validation and https://smashingmagazine.com/2022/09/inline-validation-web-forms-ux/
- **Licence:** articles. **Award:** not applicable.
- **Findings:**
  - Baymard: 31% of sites lack inline validation. It advises against premature validation and says errors should clear as soon as the field is fixed.
  - Smashing: users disliked live validation when errors kept appearing, and late validation generally performed better.
  - "Reward early, punish late" (Konjević): validate on blur the first time, then live while an error is showing. His article reports +22% success and −22% errors in a single non-peer-reviewed comparison.
- **Learn:** ship this as `validateOn="smart"` by default. The success check-mark animates in early (on a valid keystroke once the field is dirty); the error animates in late (on blur or submit).
- **Verdict: strong.**

### 14. Origin UI (now part of coss.com) — password strength input and input-with-tags, via 21st.dev
- **URLs:** https://21st.dev/community/components/originui/input/input-with-password-strength-indicator and https://21st.dev/@originui/components/input-with-tags.md
- **Licence:** MIT (project; not re-verified this session). **Award:** none found.
- **Contents:** a show/hide toggle plus a requirements list with a segmented bar, built on shadcn Input and Label, installable through the shadcn CLI. It also has many input micro-variants: character limit, mask, required, and so on.
- **Learn:** this is the baseline shadcn community users already expect, and it is static, with no motion. Our edge is motion choreography and a11y announcements on top of the same structure.
- **Verdict: okay.**

### 15. Aceternity UI — Placeholders and Vanish Input
- **URL:** https://ui.aceternity.com/components/placeholders-and-vanish-input
- **Licence:** free component; licence terms not verified this session. **Award:** none found.
- **Contents:**
  - A `placeholders: string[]` array cycles with a slide animation.
  - On submit, the typed text dissolves into particles (canvas) and clears.
  - Aceternity credits OpenAI's hero section and Rauno's "Vanish input" craft piece as inspiration.
  - It depends on framer-motion.
- **Learn:**
  - Rotating placeholders suit search and AI prompts but are a label anti-pattern for forms, so use them only alongside a real label.
  - The submit-dissolve is a memorable "sent" signal; gate it behind reduced motion and pause it off-screen.
- **Verdict: okay.** Use it for prompt and search variants only.

### 16. Aceternity Signup Form / Inspira UI input port (radial hover)
- **URLs:** https://ui.aceternity.com/components/signup-form and https://v1.inspira-ui.pages.dev/components/input-and-forms/input
- **Licence:** not verified this session. **Award:** none found.
- **Contents:** a shadcn Input and Label with motion. The Inspira (Vue) port describes a radial gradient that follows the cursor across the input container on hover. I could not confirm the same behaviour in Aceternity's original.
- **Learn:** a pointer-following border light suits a "Glass" or "Sci-fi" variant. Pointer only, never on touch, and static in forced-colors mode.
- **Verdict: okay.**

### 17. Cult UI — Prompt Composer and Morph Surface
- **URLs:** https://21st.dev/@cult-ui/components/prompt-composer and https://cult-ui.com/docs/components/morph-surface
- **Licence:** MIT (repo; not re-verified this session). **Award:** none found.
- **Contents:**
  - Prompt Composer is a multiline input with an animated gradient border, a staggered placeholder, a loading state, and send and attach buttons.
  - Morph Surface is a pill that expands into a textarea form with spring animation. Both use motion.
- **Learn:** "a pill that grows into a field" is a good collapsed-textarea pattern (a feedback widget or comment box). A loading state on the field itself, not just the button, is rare and useful for async validation.
- **Verdict: okay.**

### 18. Clerk Elements — OTP primitive example
- **URL:** https://clerk.com/docs/guides/customizing-clerk/elements/examples/primitives
- **Licence:** docs example; code licence not verified. **Award:** none found.
- **Contents:**
  - Digit spans fade and scale in and out.
  - The focus highlight glides between slots using a shared `layoutId`.
- **Learn:** a shared-layout focus ring that travels between slots is the single most "alive" OTP detail, and it is cheap with Motion. Use our `snappy` spring.
- **Verdict: okay.** The pattern is strong; the source is only a docs snippet.

### 19. 21st.dev — Digit Input (sidiora-labs) and OTP Input (dev.yadhakim)
- **URLs:** https://21st.dev/@sidiora-labs/components/digit-input.md and https://21st.dev/@dev.yadhakim/components/otp-input.md
- **Licence:** per-author; not verified. **Award:** none found.
- **Contents:**
  - Digit Input: typed digits roll up into place while an invisible real input on top handles selection, paste and a11y. The same architecture as input-otp, with an odometer-style animation.
  - OTP Input: the usual auto-advance, backspace navigation and paste, with Motion states.
- **Learn:** the invisible-input-plus-animated-glyph architecture works, and the roll-up digit is a good "Fintech" variant.
- **Verdict: okay.**

### 20. Supabase Design System — Input OTP
- **URL:** https://supabase.com/design-system/docs/components/input-otp
- **Licence:** Apache-2.0 (Supabase repo; not re-verified this session). **Award:** none found.
- **Contents:** a thin wrapper over input-otp with copy-paste support and a caret-blink animation. Not animated otherwise.
- **Learn:** confirms that most production design systems stop at "input-otp plus a blinking caret", which leaves the room for motion.
- **Verdict: okay.**

### 21. ForgeUI — Animated OTP
- **URL:** https://www.mintlify.com/AmanShakya0018/forgeui/components/animated-otp
- **Licence:** not verified. **Award:** none found.
- **Contents:** a looping demo with a glow border that moves between boxes via `layoutId`, plus blur animations. It is a demo, not a functional input.
- **Verdict: skip.** It is not an input. The only idea worth keeping, a travelling highlight, is better shown by #18.

### 22. Material Design 3 — Text fields
- **URL:** https://m3.material.io/components/text-fields/guidelines
- **Status:** I could not read this page; only the title loaded. I cannot report its motion values or states from this session.
- **Verdict:** none possible this session. Re-check manually for the floating-label motion spec.

Also checked but not usable: Rauno "Vanish input" (https://rauno.me/craft/vanish-input), where the page has no text description, and Animate UI docs (https://animate-ui.com/docs), where the docs page lists no input, OTP or password components and has no licence on that page.

---

## Micro-states and motion, per component

Token mapping, using our scale:

| Token | Use |
|---|---|
| `snappy` (~150–200 ms) | Focus rings, caret, small icons |
| `gentle` (~250–400 ms) | Labels, heights, messages |
| `playful` (~400–700 ms) | Success flourishes, completion waves |

### Text Input / Smart Field

| State | What changes | Motion |
|---|---|---|
| idle | Label sits inside as the placeholder (floating variant) or above (static); border at rest | none |
| hover | Border lightens one step; optional pointer-follow light (Glass/Sci-fi) | colour 100 ms ease-out |
| focus (keyboard) | Electric-blue 2px ring via `:focus-visible`; label floats up and scales to about 0.8 | ring `snappy`; label translate+scale `gentle`, using transform only, no layout |
| focus (pointer) | Same ring (inputs always show focus), label floats | same |
| typing | Clear button fades in once the value is non-empty; the count appears past the threshold | clear button opacity+scale 0.9→1 `snappy` |
| validating (async) | Suffix spinner after 300 ms of debounce; `aria-busy` | spinner fade-in delayed 150 ms to avoid flashing |
| valid | Check icon draws in the suffix (stroke-dashoffset) | `playful`, once per transition to valid, not on every keystroke |
| invalid | Border and ring turn to the danger token; message slides down from 0 height; field shakes once | message height `gentle`; shake ±4px, 3 cycles, ≤300 ms; on submit or blur only |
| success (submitted) | Optional field-level flash | `gentle` |
| disabled | 50% contrast, `cursor-not-allowed`, no hover | none |
| read-only | No border (or a dashed one), text selectable, copy button allowed, focusable | none |
| prefix/suffix | Static adornments; units, currency, `https://` | prefix colour follows focus |

### Textarea

All the field states above, plus the following:

- **Autosize:** use `field-sizing: content` with min and max rows. The wrapper's height uses a `gentle` spring. Beyond max rows, switch to scrolling and fade the top and bottom edges.
- **Count:** grapheme count via `Intl.Segmenter`, hidden until a threshold. A ring or bar fills toward the limit and turns warning at 90% and danger when over. Do not hard-truncate.
- **Mentions:** typing `@` opens a listbox anchored to the caret (reuse our Combobox). The chosen mention becomes an atomic token that Backspace deletes in one go. The token pops in with scale 0.9→1 `snappy`.
- **Submit:** with Cmd/Ctrl+Enter, the text can optionally collapse or dissolve (the prompt variant).

### Tags input

| State | What changes | Motion |
|---|---|---|
| add | Chip enters with scale+opacity; siblings reflow via `layout` | `snappy` spring, layout `gentle` |
| highlight (first Backspace) | Last chip gets an outline and nudges | `snappy` |
| remove | Chip shrinks to zero width, siblings close the gap | `gentle` |
| invalid/duplicate | The existing duplicate chip pulses, and the new text shakes | ≤300 ms |
| max reached | Input hides or disables; the counter shows "5/5" | fade |
| edit | Chip morphs into an inline input (shared `layoutId`) | `gentle` |
| paste | Text splits on delimiters; chips stagger in 30 ms apart, capped at 300 ms in total | `snappy` |

### Password

| State | What changes | Motion |
|---|---|---|
| eye toggle | Icon morphs (an eyelid path, or a slash that draws in); characters cross-fade between dots and glyphs | `snappy`; keep the caret position and selection |
| strength | A 4–5 segment meter fills by score; colour moves from danger to warning to success; a text label ("Weak", ..., "Strong") goes to a polite live region | width `gentle`; never only colour |
| caps lock | A warning chip appears when `getModifierState('CapsLock')` is true while the field has focus | `snappy` slide-in; announced politely |
| requirements | Checklist items tick as they are met (circle → check draw) | `playful` per item, staggered |
| generate | The button fills the field with a scramble-to-final animation and switches the field to visible | `playful`, ≤600 ms; reduced motion shows the final value instantly |
| breached | Async HIBP k-anonymity check on blur gives a warning message | `gentle` |
| autofilled | `:autofill` gives a subtle tint, so the user knows a manager filled it | none |

### Input OTP

| State | What changes | Motion |
|---|---|---|
| idle | Slots, the first one active (focus ring); fake caret blinks | caret blink at about 1 s steps, stopped under reduced motion |
| typing | Character pops in (scale 0.6→1 plus y 4→0); the active ring travels via shared `layoutId` | `snappy` |
| paste/autofill | All slots fill with a left-to-right stagger of 40 ms | `snappy` per slot, ≤300 ms in total |
| rejected char | Active slot micro-shakes (±2px) and the reason is announced | 150 ms |
| complete | Completion wave (slots lift 2px in sequence), then `onComplete` | `playful` |
| verifying | Slots dim; a shimmer sweeps across; `aria-busy` | loop paused off-screen |
| error | Whole group shakes once and tints danger; error text slides in; after 600 ms the value clears and focus returns to slot 1 (configurable) | shake ≤300 ms |
| success | Slots merge into a single pill with a check (a morph via `layoutId`) | `playful` |
| disabled/read-only | Static | none |
| resend | Countdown ring on the resend link | linear and progress-like, the only non-spring motion |

---

## Accessibility (all components)

- **Labels:** a visible `<label>` is always present. A floating label must stay a real label, not a placeholder, and placeholders never replace labels. For OTP, use one label for the whole group: input-otp gives screen readers a single control with a single name.
- **Descriptions and errors:**
  - Link help text through `aria-describedby` and error text through `aria-errormessage`, with `aria-invalid` set only once the error is visible (React Aria pattern).
  - Announce errors on blur or submit through a polite live region. On submit, move focus to the first invalid field or to an error summary.
- **Counts:** announce in a debounced live region (GOV.UK pattern), not on every keystroke.
- **Strength and caps lock:** polite live region, as text. Never colour only.
- **Keyboard:**
  - Clear button: give it `aria-label="Clear"`, and also clear on Esc when the field has a value.
  - Tags: ←/→, two-step Backspace and Delete.
  - OTP: arrow keys and Home/End move between slots, Backspace moves back.
  - Mentions listbox: `aria-activedescendant`.
- **Focus:** use `:focus-visible` with our electric-blue ring, 2px with a 2px offset, contrast ≥3:1 against the off-black background. Text inputs always show focus.
- **Touch targets:** at least 44×44 for the clear, eye, generate and copy buttons (the hit area can exceed the icon). OTP slots at least 44px wide.
- **Reduced motion:** drop shakes, waves, scrambles, particle dissolves and caret blink. Keep colour and opacity changes at 100 ms or less. Height changes become instant.
- **Forced colors:** borders use `CanvasText`, focus uses `Highlight`, the meter shows segments as borders, and checklist icons survive (use `forced-color-adjust: auto` and avoid backgrounds that carry meaning).
- **Input hints:**
  - `autocomplete`: `one-time-code`, `current-password`/`new-password`, `email`, `username`.
  - `inputmode`: `numeric`, `email`.
  - Also set `enterkeyhint`, `spellcheck="false"` on codes, and `autocapitalize="off"`.
- **Never block paste** in password or OTP fields (NIST).

---

## Innovative ideas (rarely or never shipped)

1. **Haptic springs:**
   - Call `navigator.vibrate(8)` on OTP slot fill and a 2-pulse pattern on error (Android only; feature-detect).
   - Match the vibration envelope to the spring's settle time.
2. **Sound cues tied to the tempo provider:** a soft tick per character and a two-note chime on completion. Off by default, with a `sounds` prop and a user mute that respects `prefers-reduced-motion` as a proxy.
3. **Physics tags:** chips hang on a spring "rail". Dragging to reorder stretches neighbours and they settle back with the `playful` spring. A removed chip falls with gravity and fades (reduced motion: instant removal).
4. **Typed-characters-as-matter:** in a Sci-fi or Glass password field, each masked dot condenses from a blur; toggling visibility "decrypts" left to right (scramble). This already appears as "generate"; extending it to the reveal is new.
5. **WebOTP "arrival" choreography:** when the device fills the code, slots fill from a single origin point (the device icon) instead of keystroke pops. This tells the user it came from their phone.
6. **Requirements to `passwordrules` to Generate:** one requirements object feeds the visible checklist, Safari's generator via `passwordrules`, and our own Generate button. No library does this.
7. **AI-assisted fields:**
   - Inline ghost-text completion (Tab to accept) for textareas.
   - "Fix this" on an invalid field: for example, "Did you mean gmail.com?" via a typo-domain list. Ship that one locally with no model.
8. **Voice dictation button** for textareas, using the Web Speech API where available. A level meter animates around the mic, and the transcript streams in as ghost text before it commits.
9. **Glass refraction focus:** focus brightens a backdrop-blur pane behind the field and shifts a specular highlight toward the caret position.
10. **Elastic overflow:** typing past `maxLength` on a short field rubber-bands the extra glyphs (stretch and snap back) instead of silently ignoring them, with the count announced.
11. **Count as a ring that "breathes"** near the limit (scale 1↔1.04 at 90%+). It becomes static under reduced motion.
12. **Smart prefix detection:** pasting `https://acme.com` into a field with a `https://` prefix strips the duplicate, and the prefix flashes to show it absorbed it.

---

## 1) Ranked top 10

### Text fields (Text Input, Textarea, Tags)
1. React Aria TextField: validation contract and a11y wiring.
2. Ark UI Tags Input: the most complete tags state machine.
3. GOV.UK Character Count: counter a11y and over-limit behaviour.
4. Baymard/Smashing "reward early, punish late": validation timing.
5. CSS `field-sizing: content`: zero-JS autosize, now Baseline.
6. Base UI Field data attributes (valid, invalid, dirty, touched): styling hooks on our own stack.
7. Emblor: the shadcn feature-parity bar for tags (autocomplete, reorder).
8. Origin UI input micro-variants: the community's expected baseline.
9. Cult UI Prompt Composer / Morph Surface: loading-in-field, pill-to-textarea.
10. Aceternity Vanish / Signup inputs: motion inspiration, prompt and search only.

### OTP and password
1. input-otp: single-input engine, paste, password-manager handling, fake caret.
2. Base UI OTP Field: API vocabulary (`onValueInvalid`, `autoSubmit`, `data-complete`).
3. WebOTP + `autocomplete="one-time-code"`: SMS autofill on both platforms.
4. NIST 800-63B rev 4: what the requirements checklist should (not) enforce.
5. zxcvbn-ts: real strength estimation.
6. Apple `passwordrules`: generator interop.
7. Clerk Elements OTP example: shared-layout travelling focus.
8. Ark UI Password Input: visibility state model.
9. 21st.dev Digit Input: invisible input with roll-up glyphs.
10. Supabase Input OTP: the production baseline we need to exceed.

---

## 2) Named variants per component (style-tagged)

### Text Input / Smart Field (12)
1. **Hairline**: bottom rule only; the label lifts and the rule draws from the centre on focus. *Minimal/editorial*
2. **Ma**: generous negative space, a vertical label on the left, the focus ring replaced by a single ink dot. *Japanese*
3. **Frost**: backdrop-blur pane, inner highlight, pointer-follow light on hover. *Glass*
4. **Pressed**: inset shadow that deepens on focus, as if the field is pushed in. *Neumorphic/tactile*
5. **Slab**: 2px solid border, monospaced label tab, hard offset shadow that snaps on focus. *Brutalist*
6. **Chrome Bevel**: bevelled border, pixel caret, a scanline on focus. *Retro/Y2K*
7. **Etched**: engraved-plate look with an embossed label. *Skeuomorphic*
8. **Pebble**: fully rounded; the label bounces up with the `playful` spring. *Playful/organic*
9. **HUD**: corner brackets that close in on focus; typing ticks a readout. *Sci-fi*
10. **Atelier**: serif label, a thin rule that animates to a deeper tone, slow `gentle` motion. *Luxury*
11. **Fjord**: soft grey fill, large radius, calm colour shifts. *Scandinavian*
12. **Ledger**: tabular numerals, a currency prefix, a thousands separator applied live with the caret preserved. *Fintech*

### Textarea (10)
1. **Manuscript**: autosizing, lined baseline grid, a word count in small caps. *Minimal/editorial*
2. **Washi**: soft paper tone; the count is a filling brush stroke. *Japanese*
3. **Pill-to-Pane**: a collapsed pill that springs open into a textarea on focus. *Playful/organic*
4. **Prompt**: animated border during loading, ghost-text completion, Cmd+Enter to send. *Sci-fi*
5. **Frost Composer**: glass pane, attachment chips, a mention popover. *Glass*
6. **Typewriter**: monospace, a carriage-return nudge on Enter. *Retro/Y2K*
7. **Terminal**: green-on-black, prompt prefix, block caret. *Brutalist*
8. **Note Card**: a card with a paper-edge shadow that lifts on focus. *Skeuomorphic*
9. **Memo**: calm, plain, with the count ring bottom-right. *Scandinavian*
10. **Statement**: a capped-length "payment note" with a counter and an emoji-safe count. *Fintech*

### Tags input (10)
1. **Inline Chips**: chips flow inside the field, with two-step Backspace. *Minimal/editorial*
2. **Rail**: physics chips on a spring rail with drag-reorder. *Playful/organic*
3. **Hanko**: square stamp-style chips that "press" in on add. *Japanese*
4. **Glass Pills**: translucent chips over a blurred field. *Glass*
5. **Keycaps**: chips as pressable keys with a depth change on hover. *Neumorphic/tactile*
6. **Labels**: bracketed `[tag]` text, no chips. *Brutalist*
7. **Sticker**: rotated chips that settle with a wobble. *Retro/Y2K*
8. **Telemetry**: chips with a status dot and a count badge. *Sci-fi*
9. **Recipients**: email chips with avatar and validation (invalid chips tinted), paste a list to split. *Fintech*
10. **Locale Chips**: RTL-aware ordering, IME-safe delimiters (no commit during composition). *Regional*

### Password (10)
1. **Quiet**: eye toggle and caps-lock chip only. *Minimal/editorial*
2. **Meter Bar**: a 4-segment zxcvbn meter with a text label and feedback hint. *Fintech*
3. **Checklist**: NIST-style requirements that tick as met, with `passwordrules` sync. *Scandinavian*
4. **Vault**: a dial-like strength ring around the lock icon. *Skeuomorphic*
5. **Decrypt**: reveal and generate use a scramble-resolve animation. *Sci-fi*
6. **Frosted Secret**: blurred glyphs that sharpen on reveal. *Glass*
7. **Plunger**: the eye toggle is a pressable key with a spring. *Neumorphic/tactile*
8. **Sumi**: the strength fills like an ink stroke. *Japanese*
9. **Signet**: gold-tone hairline meter, generous spacing, slow `gentle` motion. *Luxury*
10. **Mood**: the icon reacts to strength (from weak to strong). *Playful/organic*

### Input OTP (12)
1. **Slots**: input-otp default with a fake caret and a travelling ring. *Minimal/editorial*
2. **Odometer**: digits roll up into place. *Fintech*
3. **Wave**: per-char pop plus a completion wave and a merge to a pill on success. *Playful/organic*
4. **Glass Cells**: frosted slots; the active slot brightens. *Glass*
5. **Keycap Cells**: slots look like keys that depress on entry. *Neumorphic/tactile*
6. **Segmented**: seven-segment LCD digits. *Retro/Y2K*
7. **Hard Grid**: square cells, a thick border, an invert on active. *Brutalist*
8. **Uplink**: the WebOTP arrival animation, a scanning shimmer while verifying. *Sci-fi*
9. **Shoji**: thin dividers, no boxes; the active cell glows softly. *Japanese*
10. **Card PIN**: masked dots with a reveal-last-digit option. *Fintech*
11. **Seal**: an engraved, coin-like success state. *Luxury*
12. **Grouped**: 3–3 or 4–4 grouping with a separator, locale-aware digits (Arabic-Indic numerals normalised). *Regional*

---

## 3) The five most impressive interactions

1. **A single invisible input under animated slots (input-otp, 21st.dev Digit Input).** It keeps native paste, undo, SMS autofill, password-manager behaviour and a single screen-reader control, while the visible layer is free to animate. Correct mechanics and expressive motion stay fully decoupled.
2. **Password-manager badge accommodation (input-otp `pushPasswordManagerStrategy`).** It detects the injected badge and widens the input by 40px behind a clip-path, so nothing shifts. It is invisible craft that fixes a real-world bug most libraries ignore.
3. **The shared-layout travelling focus ring across OTP slots (Clerk Elements example).** One element glides between cells instead of rings blinking on and off, so the field feels physical. It costs one `layoutId`.
4. **Placeholder-cycling plus dissolve-on-submit (Aceternity Vanish Input, credited to Rauno).** It gives a clear "sent" signal for prompt and search fields. Particles also show where the text went, which makes it more than decoration.
5. **Two-step Backspace and inline chip editing (Ark UI Tags Input).** The first Backspace highlights, the second deletes, and Enter or double-click turns a chip back into text. It prevents the most common tags-input mistake and needs only a small motion cue.

Runner-up: GOV.UK's debounced, over-limit-tolerant character count. It is not flashy, but it is evidence-based.

---

## 4) Gap list vs best-in-class (what we lack today)

The first five matter most.

1. **No Field primitive shared by every input.** We need one `Field` (label, description, error, count, `data-*` states) like React Aria, Base UI or Ark. Combobox and Date Picker should adopt it.
2. **No validation timing model.** We need `validateOn="smart"` (reward early, punish late), async validation with a debounce and `aria-busy`, and server-error injection.
3. **No OTP with SMS autofill:** single-input architecture, `one-time-code`, optional WebOTP, `onValueInvalid`, `autoSubmit`.
4. **No password intelligence:** a zxcvbn adapter, caps-lock detection, a NIST-default checklist, `passwordrules` sync, a generator, an optional HIBP check.
5. **No accessible counter:** grapheme-correct count, a threshold, a debounced live region, over-limit allowed.
6. **No tags state machine:** two-step Backspace, inline edit, paste-split, `validate`/`max`/`allowOverflow`, IME-safe delimiters.
7. **No CSS-first autosize textarea**, using `field-sizing` with a fallback and a max-rows scroll fade.
8. **No mentions:** a caret-anchored listbox that reuses Combobox, with atomic tokens.
9. **No forced-colors QA** across fields (meters and check icons in particular).
10. **No input masking and formatting** (currency, phone, card) that preserves the caret.
11. **No shared "reject" and "complete" motion primitives** (shake, wave, merge) built on the tempo provider for every field and the Animated Button.
12. **No i18n edge cases:** RTL, IME composition (no commit during `compositionstart`/`end`), and locale digit normalisation for OTP.

---

## 5) "Done" checklist per component

Every component also needs the following:

- **Tokens:** motion tokens only, via the tempo provider. Reduced motion collapses to opacity changes of 100 ms or less. Pause loops off-screen with IntersectionObserver.
- **Theming:** dark off-black default, a light theme, and violet primary on actions only. The focus ring is electric-blue, 2px with a 2px offset, at 3:1 contrast or better.
- **Testing:** forced-colors pass (Windows High Contrast screenshot). axe clean, and screen reader checked with VoiceOver and NVDA.
- **Quality gates:** SSR-safe with no hydration mismatch, and React 19 `ref` as a prop. Under 50 ms interaction latency, transform and opacity animations only, and no layout thrash.
- **Shipping:** registry entry, a Storybook-style demo of every state, docs (anatomy, props table, a11y notes, motion spec table, do/don't), and unit tests for keyboard and paste.

### Text Input / Smart Field
- **States:** idle, hover, focus-visible, typing, validating, valid, invalid, disabled, read-only, autofilled (`:autofill`).
- **Variants:** at least the 12 above, with label modes static, floating and inline. Prefix/suffix slots, clear button, copy button.
- **API:**
  - `label`, `description`, `error` (string or function), `value`/`defaultValue`/`onValueChange`
  - `validate` (sync or async), `validateOn` (`smart` | `blur` | `change` | `submit`), `isInvalid`, `required`
  - `prefix`, `suffix`, `clearable`, `maxLength`, `showCount`, `countThreshold`, `mask`/`format`, `size`, `variant`
- **Motion spec:**
  - label float: `gentle`
  - ring: `snappy`
  - error: message `gentle`, shake ≤300 ms
  - valid check: `playful`, once
- **Validation:** reward early, punish late; async debounce of 300 ms; `aria-busy`.
- **a11y:** `aria-describedby`/`aria-errormessage`, `aria-invalid` only once the error is shown, polite live error, clear button labelled with a 44px target, Esc clears.
- **Performance:** no re-render per keystroke outside the field; the count uses `Intl.Segmenter`.

### Textarea
- **States:** as Text Input, plus at-max-rows (scrolling) and over-limit.
- **Variants:** the 10 above.
- **API:** `minRows`, `maxRows`, `autosize` (CSS `field-sizing` with a ResizeObserver fallback), `showCount`, `countType` (`chars` | `words` | `graphemes`), `countThreshold`, `allowOverLimit`, `mentions={{ trigger, source }}`, `onSubmitShortcut`.
- **Motion:** height via a wrapper spring (`gentle`), count ring fill, mention chip pop (`snappy`).
- **Validation:** over-limit is a submit error, not a blocked input.
- **a11y:**
  - Count goes to a live region debounced by about 1 s.
  - Mentions use the combobox pattern with `aria-activedescendant`.
  - Mention tokens get an `aria-label`.
- **Performance:** no layout reads per keystroke when CSS autosize is supported.

### Tags input
- **States:** empty, has-tags, tag-highlighted, tag-editing, invalid, max-reached, disabled, read-only.
- **Variants:** the 10 above.
- **API:** `value`/`onValueChange`, `delimiter` (a string or RegExp), `addOnPaste`, `addOnBlur`, `max`, `allowOverflow`, `validate`, `onValueInvalid`, `editable`, `reorderable`, `suggestions` (via Combobox), `renderTag`.
- **Motion:** chip add `snappy`; remove collapses width `gentle`; layout reflow; duplicate pulse; paste stagger (30 ms, capped at 300 ms).
- **Validation:** duplicates, max, and per-tag custom checks, with the reason announced.
- **a11y:**
  - The list is announced as a list with a count.
  - Each remove button is labelled "Remove {tag}".
  - Keyboard: ←/→, two-step Backspace, Delete, Enter to edit.
  - Delimiters must not commit during IME composition.
- **Performance:** keyed chips, and `layout` animations only on siblings within view.

### Password
- **States:** hidden, visible, caps-lock-on, scoring, weak through strong, requirement met or unmet, breached-warning, autofilled, disabled.
- **Variants:** the 10 above.
- **API:**
  - Visibility: `visible`/`onVisibilityChange`, `autoComplete` (`current-password` | `new-password`).
  - Strength: `strength={{ estimate: zxcvbnAdapter, userInputs: [email] }}`, plus `requirements` (NIST-default: min length, not breached, not similar to the email; composition opt-in).
  - Interop: `passwordRules` (auto-serialised from `requirements`), `generate` (length and charset), `breachCheck` (HIBP k-anonymity, opt-in), `showCapsLockWarning` (default on).
- **Motion:** eye morph `snappy` (caret and selection preserved); meter `gentle`; checklist ticks `playful` and staggered; generate scramble ≤600 ms.
- **Validation:** never block paste; feedback text comes from the estimator.
- **a11y:**
  - The toggle is a button with `aria-pressed` and a label ("Show password").
  - Strength and caps lock go to a polite live region as text.
  - The checklist is a list with met or unmet state in text.
- **Performance:** lazy-load the estimator dictionaries on first focus; run the estimate in a `requestIdleCallback` or worker.

### Input OTP
- **States:** idle, active slot, typing, pasted or autofilled, rejected char, complete, verifying, error, success, disabled, read-only, resend cooldown.
- **Variants:** the 12 above.
- **API:**
  - Value: `length`, `value`/`onValueChange`, `onComplete`, `onValueInvalid`, `validationType` (`numeric` | `alpha` | `alphanumeric` | `none`), `normalize`.
  - Behaviour: `autoSubmit`, `mask`, `groups` (for example `[3,3]`), `webOtp` (feature-detected, AbortController), `clearOnError`.
  - States and slots: `status` (`idle` | `verifying` | `error` | `success`), `resend={{ cooldown, onResend }}`, `renderSlot`.
- **Architecture:** a single real input with `autocomplete="one-time-code"`, `inputmode="numeric"` and `pattern`. Handle password-manager badges as input-otp does.
- **Motion:**
  - char pop: `snappy`
  - travelling ring: shared `layoutId`, `snappy`
  - paste fill: stagger of 40 ms
  - completion wave: `playful`
  - error shake: ≤300 ms, then clear
  - success merge: `playful`
  - caret blink: stops under reduced motion
- **Validation:** reject invalid characters with a reason, and announce errors from verification.
- **a11y:**
  - One labelled control.
  - Instructions ("Enter the 6-digit code sent to …") through `aria-describedby`.
  - Status changes in a polite live region.
  - The resend countdown is announced only at start and end.
  - Slots are at least 44px wide.
- **Performance:** no per-slot React state churn (derive slots from a single string); animation only on the slot that changed.
