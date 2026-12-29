# Research: pickers, uploads and full forms/flows

Date: 2026-12-09. Scope: Date Picker (single / range / presets / natural-language), File Upload, Stepper / wizard,
Login + Signup, Newsletter / Waitlist, Contact form, Settings page, form layout and validation.

**How to read this.** Each result below was read this session unless it says otherwise. "Read" means the page was
fetched and summarised. "Not read" means the page could not be fetched (login wall, JS-only, or not attempted to stay
within budget). In that case the behaviour is described from general product knowledge, flagged **(not re-verified)**,
and should be checked before it drives a design decision. Star counts are from the GitHub page on the day of reading.
Awards: none of the results had an award that could be verified this session; each says "unverified" where relevant.

Rule kept throughout: describe behaviour and structure only. Nothing here asks us to copy a company's visuals, code or
fonts. Links go to official docs or MIT/Apache repos, not to code copies.

---

## 1. Form-level behaviour: the rules we should build in

### 1.1 Validation timing (the consensus)

| Source | Position |
|---|---|
| GOV.UK validation pattern (read) | Validate on submit/continue, not on blur. Do not validate while typing. Inline only where research shows it helps (e.g. character count). Use `novalidate`; do not rely on HTML5 bubbles. Ignore harmless characters (spaces, hyphens) instead of rejecting them. Always validate on the server too. |
| Smashing, "Complete guide to live validation UX" (read) | Late validation: on leaving a **non-empty** field. Never on focus of an empty field. Empty required fields only on submit. **Reward early, punish late**: clear an error on the keystroke that fixes it; flag a new error only on blur. Keystroke feedback is right for password strength. "Validate" button for complex values (VAT). Avoid disabled submit buttons. |
| NN/g error guidelines (read) | Errors next to the field, colour plus icon (not colour only), no tooltips for errors, summary is a supplement not a replacement, don't show errors while typing, extra help after repeated failures. |
| Baymard (search result only) | Avoid premature validation; remove the error as soon as it is fixed. |

**Our default (recommended):** `validateOn: "blur-if-filled"` + `revalidateOn: "change"` once a field has errored,
empty-required only on submit. This is "reward early, punish late". It maps cleanly onto library options:
react-hook-form `mode: "onTouched"` (close), Conform `shouldValidate: "onBlur"` + `shouldRevalidate: "onInput"`,
Base UI `validationMode="onBlur"` (field) with revalidate on change after submit (Base UI's `onSubmit` mode already
re-validates on change after the first submit).

### 1.2 Error summary and focus-first-error

- GOV.UK error summary (read): one summary even for a single error; at the top of `main`, above the `h1`, below
  breadcrumbs; **focus moves to the summary**; heading "There is a problem"; each item links to its field (first field
  of a multi-part input like a date; first option of a radio group); wording matches the inline message; page
  `<title>` gets an "Error: " prefix.
- react-hook-form `shouldFocusError` (default true, read): focus jumps to the first invalid field in registration order.
- **Rule for us:** short forms (up to ~5 fields): focus the first invalid field. Long forms and wizards: render an
  error summary, focus it, each entry is a link that focuses its field and scrolls it into view. Announce the error
  count via a polite live region only if focus does not move (focus movement already announces).

### 1.3 Async validation

- TanStack Form (read): `onChangeAsync` / `onBlurAsync`; sync runs first and async only if sync passes (unless
  `asyncAlways`); `asyncDebounceMs` per validator.
- Conform (read): async checks such as "email already taken" run on the server; the client schema returns
  "validation undefined" so Conform defers to the server; intent lets you validate one field only.
- Base UI Field (read): `validationDebounceTime` for `onChange` mode.
- **Rule for us:** a field-level `pending` state with an inline spinner inside the field (not on the submit button),
  debounced 300–500 ms, stale responses discarded (abort controller or request id), and a submit that waits for
  in-flight async checks rather than ignoring them.

### 1.4 Autofill and password managers

- web.dev sign-in best practices (read): `autocomplete="username"` on the email field even when `type="email"`;
  `current-password` for sign-in, `new-password` for sign-up and reset; stable `name`/`id`; show-password toggle is a
  `type="button"` with an `aria-label` that warns the password will be shown; don't ask for email/password twice;
  buttons say "Sign in" / "Create account"; disable the button only after click; remove the form from the DOM or
  navigate after success so the password manager detects the submit.
- web.dev passkey form autofill (read): `autocomplete="username webauthn"`; feature-detect with
  `PublicKeyCredential.getClientCapabilities()` → `conditionalGet`; call `navigator.credentials.get({ mediation:
  "conditional", signal })` on load so passkeys appear in the autofill dropdown next to passwords; abort it before
  starting a modal passkey flow; handle `NotAllowedError` / `AbortError`; call `signalUnknownCredential()` when the
  server doesn't recognise a credential.
- Not on that page but standard: `autocomplete="one-time-code"` + `inputmode="numeric"` for OTP fields.
- **Autofill styling:** Chrome paints `:autofill` with its own background. A dark UI must restyle `:-webkit-autofill`
  (box-shadow inset trick) or autofilled fields look like a bright error state. We should ship this in the base field.

### 1.5 Submit states, drafts, undo, unsaved changes

- Submit lifecycle: `idle → validating → submitting → success | error`, with `isSubmitting`, `isSubmitSuccessful`,
  `isDirty`, `dirtyFields` (react-hook-form, read) and `canSubmit`/`isPristine` (TanStack Form, read). Our Animated
  Button family already covers the button side; the gap is wiring it to form state (see section 6).
- Base UI Field exposes `data-dirty`, `data-touched`, `data-valid`, `data-invalid`, `data-filled`, `data-focused`,
  `data-disabled` (read). These are the right styling hooks and we should mirror the same names.
- Draft saving: Uppy's Golden Retriever restores files after a crash (read). For forms, the equivalent is a
  `useFormDraft(key)` that writes to `sessionStorage` on change (throttled) and offers "Restore draft?" on mount.
- Unsaved-changes guard: `beforeunload` only when dirty, plus a router-level confirm (in-app dialog, not
  `window.confirm`) with "Discard / Keep editing / Save". Not covered by any of the read sources; it is standard.
- Undo: settings that autosave should show a toast with Undo for 5–8 s instead of a confirm dialog for reversible
  changes (Linear/Notion behaviour, **not re-verified**). Irreversible actions go in a danger zone with typed
  confirmation.

---

## 2. Results (21)

### Validation guidance

**1. GOV.UK Design System: validation pattern and error summary**
- URL: https://design-system.service.gov.uk/patterns/validation/ and /components/error-summary/
- Licence: MIT (govuk-frontend); content under Open Government Licence. Activity: active public project.
- Award: unverified.
- Contains: submit-time validation, error summary placement and focus, title prefix, link targets for multi-part
  inputs, message wording rules, no HTML5 validation, server-side always. (Read.)
- Learn: the strictest, most tested baseline for accessibility. Our error summary should match its focus and linking
  rules exactly.
- Verdict: **strong**. Research-backed and accessibility-first. We differ only in allowing blur validation for
  non-empty fields.

**2. Smashing Magazine: live validation UX (Vitaly Friedman, 2022)**
- URL: https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/
- Licence: article (cite only). Award: n/a.
- Contains: reward early / punish late, late validation for non-empty fields, password strength as the keystroke
  exception, "validate" button for complex inputs, no disabled buttons, allowing overrides. (Read.)
- Learn: gives us the timing defaults and the reasoning for docs.
- Verdict: **strong**.

**3. NN/g: error message guidelines for forms**
- URL: https://www.nngroup.com/articles/errors-forms-design-guidelines/
- Licence: article. Award: n/a.
- Contains: colour plus icon, no tooltip errors, summary is not enough on its own, help after repeated errors. (Read.)
- Learn: "after 3 failures, show more help" is a nice optional prop (`escalateAfter`).
- Verdict: **okay**. Confirms the others; adds the repeated-error idea.

**4. web.dev: sign-in form best practices + passkey form autofill**
- URLs: https://web.dev/articles/sign-in-form-best-practices, https://web.dev/articles/passkey-form-autofill
- Licence: CC BY 4.0 text, Apache 2.0 samples. Award: n/a.
- Contains: autocomplete tokens, show-password toggle, conditional mediation flow and error handling. (Read.)
- Learn: the Login/Signup blocks should get these right by default; it's a cheap, real differentiator because most
  animated kits get it wrong.
- Verdict: **strong**.

### Form libraries (state + validation)

**5. React Hook Form**
- URL: https://react-hook-form.com/docs/useform · Licence: MIT · Stars: ~41k (third-party 2026 figure, not checked
  on GitHub). Award: unverified.
- Contains: `mode` (`onSubmit`/`onBlur`/`onChange`/`onTouched`/`all`), `reValidateMode`, `shouldFocusError`,
  `criteriaMode`, `delayError`, `isDirty`/`dirtyFields`/`isSubmitting`/`isSubmitSuccessful`/`isValidating`. (Read.)
- Learn: `onTouched` + `delayError` are the nearest built-in reward-early/punish-late. shadcn's Form is built on it, so
  most of our users already have it.
- Verdict: **strong**. The integration target for our field components.

**6. TanStack Form**
- URL: https://tanstack.com/form/latest/docs/framework/react/guides/validation · Licence: MIT · Stars: ~6.3–6.6k
  (sources disagree). Award: unverified.
- Contains: per-event validators (sync + async), `asyncDebounceMs`, form- and field-level validators, Standard Schema
  (Zod, Valibot, ArkType), `canSubmit`, `isPristine`. (Read.)
- Learn: the cleanest async-validation model. Our `pending` field state should accept its `isValidating`.
- Verdict: **strong**. Support it alongside RHF through a small adapter.

**7. Conform**
- URL: https://conform.guide/validation · Licence: MIT (repo; not stated on the page read) · Stars: ~4.5k
  (third-party figure). Award: unverified.
- Contains: `shouldValidate` / `shouldRevalidate`, server-first validation with `parseWithZod`, `submission.reply()`,
  async on the server, intent-based single-field validation. (Read.)
- Learn: progressive enhancement with server actions. Our fields must work with plain `name` attributes and
  server-returned errors (not only a client store).
- Verdict: **okay**. Important for the Next.js server-actions audience; smaller user base.

**8. Base UI Form + Field**
- URL: https://base-ui.com/react/components/form, /field · Licence: MIT (repo; not stated on page) · v1.9.0 seen.
- Contains: `validationMode` (`onSubmit` default, then revalidate on change; `onBlur`; `onChange`), `errors` prop for
  server errors keyed by `name`, `actionsRef.validate()`, `Field.Error match` on ValidityState keys, `Field.Validity`
  render prop, `validationDebounceTime`, and data attributes `data-dirty/touched/valid/invalid/filled/focused/disabled`.
  (Read.)
- Learn: the data-attribute vocabulary is exactly the hook set our motion layer needs (animate on
  `data-invalid` entering, not on every render).
- Verdict: **strong**. Adopt its state names.

### Pickers

**9. React Aria DateRangePicker / DatePicker / Calendar**
- URL: https://react-aria.adobe.com/DateRangePicker · Licence: Apache 2.0 (repo; not stated on page). Award:
  unverified.
- Contains: segmented date inputs (each part editable, separator `aria-hidden`), `startName`/`endName` for native form
  submit (ISO 8601), `minValue`/`maxValue`, `isDateUnavailable`, `allowsNonContiguousRanges`, `granularity`
  (day → second), `hourCycle`, `firstDayOfWeek`, `commitBehavior` (`select`/`clear`/`reset`), `shouldCloseOnSelect`,
  `maxVisibleMonths`, `validate`, `validationBehavior` (`native`/`aria`), `FieldError`. (Read.) Keyboard and live
  announcements were not on the page read; from general knowledge React Aria announces the selected range and
  month changes **(not re-verified)**.
- Learn: segmented typing is the accessible way to enter a date without the popover. `commitBehavior` for
  half-finished ranges and `allowsNonContiguousRanges` are details most kits miss.
- Verdict: **strong**. The behaviour reference for our Date Picker.

**10. react-day-picker (+ shadcn Calendar)**
- URLs: https://github.com/gpbl/react-day-picker, https://ui.shadcn.com/docs/components/calendar · Licence: MIT ·
  Stars: 6.9k. Award: unverified.
- Contains: single/multiple/range/custom modes, WCAG 2.1 AA claim, localisation and time zones, `@daypicker/react`
  from v10. shadcn examples: range, presets (Today, Tomorrow, In 3 days, In a week, In 2 weeks), month/year dropdown
  caption, date + time, booked dates, Persian calendar, `timeZone` set client-side to avoid hydration mismatch. (Read.)
- Learn: our users expect this API shape. Presets beside the grid and the `timeZone` hydration note belong in our docs.
- Verdict: **strong**. Likely our underlying grid or API model.

**11. chrono-node (natural-language dates)**
- URL: https://github.com/wanasit/chrono · Licence: MIT · Stars: ~5.3k. Award: n/a.
- Contains: `parseDate(text, ref, { forwardDate })`, `parse()` returning ranges with start/end, strict vs casual
  modes, reference instant + time zone, locales (en default; fr, ja, nl, ru and others full; de, es, pt, zh partial).
  (Read.)
- Learn: powers a "type 'next fri' or 'in 2 weeks'" field. `forwardDate: true` is essential for scheduling.
  Lazy-load it; it shouldn't be in the base bundle.
- Verdict: **strong** as an optional peer for a natural-language variant.

**12. Cal.com booker**
- URL: https://github.com/calcom/cal.com · Licence: MIT (page says no commercial code now) · Stars: 50.7k. Award:
  unverified.
- Contains (product behaviour, **not re-verified**): month grid with available days marked, time-slot column, 12/24 h
  toggle, time zone selector, layout switch (month / week / column).
- Learn: a date picker + slot list is a distinct "booking" variant. The time zone control placed inside the picker is
  the right call.
- Verdict: **okay**. Good behaviour reference; large app, not a component source.

### Uploads

**13. Uppy (Dashboard)**
- URL: https://github.com/transloadit/uppy, https://uppy.io/docs/dashboard/ · Licence: MIT · Stars: 31.1k ·
  ~11.5k commits, v6. Award: unverified.
- Contains: resumable tus uploads, pause/resume, per-file and all-file retry (`retryUpload`, `retryAll`), cancel,
  thumbnails (`waitForThumbnailsBeforeUpload`), metadata editor (`metaFields`, `autoOpen: "metaEditor"`), status bar
  states (uploading, processing, paused, complete), remote sources, webcam, Golden Retriever crash recovery, headless
  React hooks. (Read.)
- Learn: the full state model for a file row: `queued → uploading(progress, eta) → processing → complete | error`,
  plus `paused`. "Processing" after 100% is the state most animated uploaders forget.
- Verdict: **strong**. State-model reference; too heavy to depend on.

**14. react-dropzone**
- URL: https://github.com/react-dropzone/react-dropzone · Licence: MIT · Stars: 11.0k. Award: n/a.
- Contains: `useDropzone` with `getRootProps`/`getInputProps`, `accept`, `validator`, `onDropAccepted`/`Rejected`,
  `noClick`, `noPaste`, `useFsAccessApi`, `isDragActive`, `acceptedFiles`, `fileRejections`. Paste works only when the
  zone has focus. Using `<label>` as the root can open the dialog twice. (Read.) `isDragAccept`/`isDragReject` exist in
  the API from general knowledge but weren't on the page read.
- Learn: accept vs reject while dragging (MIME-only, file names aren't readable during drag) is a must-have visual
  state. Paste needs focus, so we should also listen at document level when the uploader is the page's main task.
- Verdict: **strong**. Headless behaviour layer we can wrap or mirror.

**15. React Aria DropZone + FileTrigger**
- URL: https://react-aria.adobe.com/DropZone · Licence: Apache 2.0 (repo). Award: unverified.
- Contains: `getDropOperation`, `onDrop`, `onDropEnter/Move/Exit`, `onDropActivate`, `[data-drop-target]`,
  `[data-focus-visible]`, `FileTrigger` with `acceptedFileTypes`. (Read.) Keyboard drop and paste weren't documented on
  the page.
- Learn: separates the drop target from the file-picker trigger, so the trigger is a real focusable button. The
  model to copy (in structure only) for accessibility.
- Verdict: **strong**.

**16. 21st.dev uploader community components (Animated File Upload, File Upload Progress, Upload Queue/File Drop)**
- URL: https://21st.dev (search results only; component pages not read) · Licence: varies per author, some MIT.
  Some installs need an API key. Award: unverified.
- Contains (from search snippets): animated drop zones, progress rows, queues built on Motion.
- Learn: shows the market's expected baseline of motion polish. Quality and accessibility vary; check per component.
- Verdict: **skip** as a source. Use only for a visual-bar check. Licences and a11y are inconsistent.

### Animated kits

**17. Animate UI**
- URL: https://animate-ui.com/docs · Licence: not stated on the page read (repo believed MIT, **unverified**).
- Contains: animated versions of the primitives under shadcn, on Motion, with Radix, Base UI and React Aria variants.
  The docs page did not list upload, stepper or date picker components. (Read.)
- Learn: the closest competitor in positioning (animated shadcn, multiple bases). Their gap in form flows is our
  opportunity.
- Verdict: **okay**. Competitive reference.

**18. Cult UI**
- URL: https://www.cult-ui.com · **Not read** (search returned nothing relevant). Licence and contents unverified.
- Verdict: **skip** for this report. Could not verify.

### Products (flow references)

**19. Stripe Elements / Checkout**
- URL: https://docs.stripe.com/payments/elements · Licence: proprietary service. Award: unverified.
- Contains: Payment, Express Checkout, Contact Details (Link autofill), Address, Tax ID elements; Appearance API for
  theming; localised forms with built-in error handling. (Read: overview only. The appearance and validation-timing
  pages weren't fetched.)
- Learn (product behaviour, **not re-verified**): card fields format as you type and validate on blur; card brand
  icon swaps on the first digits; the expiry field auto-advances; Link offers one-time-code sign-in for saved
  details; the pay button morphs into a spinner and then a check. Behaviour to learn from: auto-advance between
  segments, format-as-you-type, and an identity shortcut ahead of the form.
- Verdict: **strong** as a behaviour reference. Don't imitate the look.

**20. Linear / Vercel / Notion / Supabase / Resend settings and auth (product observation)**
- URLs: https://linear.app, https://vercel.com, https://notion.so, https://supabase.com, https://resend.com.
  **Not read this session**; behaviour below from general product knowledge, not re-verified. Licences: proprietary.
  Awards: unverified.
- Patterns: Linear settings autosave per field with a toast, no Save button. Vercel settings group each setting in a
  card with its own Save button that only enables when that card is dirty, and a red-bordered danger zone that needs
  you to type the project name. Notion and Linear magic-link/code sign-in: one email field, then a code step that
  accepts paste of the whole code. Supabase and Resend auth pages put SSO buttons first, then email.
- Learn: two valid settings models (autosave + undo toast vs per-card save with dirty state). Our Settings block should
  offer both.
- Verdict: **okay**. Strong patterns, but verify before citing in docs.

**21. Mobbin / Page Flows**
- URLs: https://mobbin.com, https://pageflows.com · **Not read** (login-walled). Verdict: **skip** for this report.
  Worth a manual session to screenshot real login/onboarding flows for internal reference only.

**Awwwards.** Search found Awwwards "inspiration" element pages for multi-step signup and gamified onboarding forms
(e.g. a rocket that builds as questions are answered). None could be tied to a verified SOTD date. Award status:
**unverified**. The idea worth keeping: progress shown as a growing object rather than a bar.

---

## 3. Ranked top 10

### Pickers and uploads

1. React Aria DateRangePicker: segmented input, `commitBehavior`, unavailable dates, native form names.
2. Uppy Dashboard: full upload state model, including processing, paused, retry and crash recovery.
3. react-dropzone: accept/reject during drag, rejections list, `useFsAccessApi`.
4. React Aria DropZone + FileTrigger: accessible drop target with a separate focusable trigger.
5. react-day-picker / shadcn Calendar: the API our users already know; presets; time zone.
6. chrono-node: natural-language entry with `forwardDate`.
7. Cal.com booker: date + slot + time zone as one picker variant (not re-verified).
8. Stripe Elements: segment auto-advance, format-as-you-type (not re-verified).
9. Animate UI: competitor motion baseline.
10. 21st.dev uploaders: market visual bar only.

### Full forms and flows

1. GOV.UK validation + error summary.
2. Smashing live validation guide (reward early, punish late).
3. web.dev sign-in + passkey autofill.
4. Base UI Form/Field (state vocabulary, server errors).
5. React Hook Form (integration target, focus-first-error).
6. TanStack Form (async model).
7. Conform (server-first, progressive enhancement).
8. NN/g error guidelines.
9. Stripe Checkout flow (not re-verified beyond overview).
10. Linear / Vercel settings models (not re-verified).

---

## 4. Named variants per component (8–12 each, with style direction)

Variants describe behaviour and structure; colours always come from our tokens (off-black, violet primary,
electric-blue focus ring, Geist).

### Date Picker
1. **Segment Line** (Minimal/editorial): typed segments only, calendar opens on demand; digits roll vertically on change.
2. **Preset Rail** (Fintech): range picker with a left rail of presets ("Last 7 days", "This quarter"); the selection band sweeps across the grid.
3. **Say-a-Date** (Sci-fi): natural-language input with a live parsed-result chip under it ("Fri 12 Dec, 09:00"); invalid phrases shake once.
4. **Ink Stamp** (Japanese): vertical month list with generous spacing, the selected day marked by a soft circular stamp that scales in.
5. **Frost Range** (Glass): translucent popover; the range band is a blurred gradient that stretches with the spring.
6. **Slot Booker** (Scandinavian): month grid + time slot column + time zone select, calm and spacious.
7. **Dial Time** (Neumorphic/tactile): date grid plus a rotary hour/minute dial with detents.
8. **Flip Calendar** (Skeuomorphic): month change as a page flip (cross-fade under reduced motion).
9. **Blocky Grid** (Brutalist): thick borders, no rounding, hard-cut selection, no easing beyond a 100 ms snap.
10. **Pixel Planner** (Retro/Y2K): pixel-grid days, chunky stepped month transitions.
11. **Pebble Days** (Playful/organic): days as soft blobs that squish on press, range as a joined pill.
12. **Lunar / Regional** (Regional): locale-aware calendars (Persian, Hijri, Buddhist) with RTL layout and local week start.

### File Upload
1. **Quiet Drop** (Minimal/editorial): single-line drop area, file rows slide in below.
2. **Ledger Queue** (Fintech): table of files with size, status, ETA, retry per row; progress as a thin line.
3. **Thumbnail Wall** (Scandinavian): image grid with generating-thumbnail skeletons and per-tile progress rings.
4. **Magnet Zone** (Playful/organic): zone grows and the icon "pulls" toward the cursor while dragging; reject state wobbles.
5. **Glass Tray** (Glass): floating tray that docks bottom-right with a stacked queue, expandable.
6. **Scanner** (Sci-fi): a scan line passes over each file while processing; checksum shown on complete.
7. **Paper Pile** (Skeuomorphic): files stack like sheets; completed ones settle flat.
8. **Raw Upload** (Brutalist): monospaced log of events, no drop animation, explicit text states.
9. **Floppy** (Retro/Y2K): segmented block progress bar, chunky stepping.
10. **Pressed Well** (Neumorphic/tactile): inset well that deepens on drag-over.
11. **Avatar Crop** (Luxury): single image, circular crop and zoom slider before upload.
12. **Paste Anywhere** (Minimal): no visible zone; a page-level paste or drop opens a compact confirm sheet.

### Stepper / wizard
1. **Rail** (Minimal/editorial): vertical numbered rail, the active line fills as you progress.
2. **Breadcrumb Steps** (Scandinavian): horizontal labels with an underline that glides between steps.
3. **Progress Object** (Playful/organic): an object builds as steps complete (inspired by gamified onboarding, structure only).
4. **Card Deck** (Glass): each step is a card; next slides the stack forward with depth.
5. **Checklist Sidebar** (Fintech): onboarding checklist with completion % and "resume where you left off".
6. **Terminal Steps** (Sci-fi / Brutalist): steps as command lines that print and check off.
7. **Segmented Bar** (Minimal): segmented bar on top, the current segment pulses gently while saving.
8. **Dial Progress** (Neumorphic/tactile): circular progress knob with step ticks.
9. **Chapter** (Luxury / editorial): one question per screen, large type, generous fades.
10. **Branching Map** (Sci-fi): shows skipped and conditional steps as dimmed nodes.

### Login + Signup
1. **Passkey First** (Minimal): one field with `username webauthn`, passkey autofill, password revealed only if needed.
2. **Magic Code** (Fintech): email → 6-box code with paste-to-fill, auto-submit, resend countdown.
3. **SSO Stack** (Scandinavian): provider buttons first, divider, then email; last-used provider badge.
4. **Split Hero** (Luxury / editorial): form on one side, product statement on the other.
5. **Glass Card** (Glass): translucent card over an animated gradient, paused off-screen.
6. **Terminal Login** (Sci-fi / Brutalist): typed prompt style, keyboard-only flow.
7. **Friendly Signup** (Playful/organic): password checklist ticks off with springy checkmarks.
8. **Two-Pane Signup** (Minimal): account → workspace name as two steps with a live URL slug preview.
9. **Biometric Prompt** (Neumorphic/tactile): pressed fingerprint button for the passkey ceremony.
10. **Invite Accept** (Scandinavian): prefilled email (read-only), shows inviter and workspace.

### Newsletter / Waitlist
1. **Inline Morph** (Minimal): input + button morph into a single "You're in" line.
2. **Queue Ticket** (Retro/Y2K): success becomes a ticket with your position number rolling up.
3. **Referral Ladder** (Fintech): position + share link + "move up N places per referral" progress.
4. **Glass Pill** (Glass): pill input in a hero, success confetti limited to reduced-motion-safe fade.
5. **Editorial Footer** (Minimal/editorial): one-line serif-free statement + field; double opt-in note.
6. **Countdown Waitlist** (Sci-fi): launch countdown with your slot.
7. **Stamp Card** (Japanese): success stamps a seal mark onto a card.
8. **Brutal Box** (Brutalist): bordered box, explicit error text, no animation beyond a snap.

### Contact form
1. **Classic Stack** (Minimal): name, email, topic, message, with error summary.
2. **Topic-first** (Scandinavian): choosing a topic reveals only the relevant fields.
3. **Conversational** (Playful/organic): one question at a time with typed replies.
4. **Split with Facts** (Fintech): form beside contact facts (hours, response time).
5. **Glass Sheet** (Glass): slide-over sheet from any page.
6. **Mail Envelope** (Skeuomorphic): message folds into an envelope on send.
7. **Command Contact** (Sci-fi): keyboard-first with shortcuts to submit.
8. **Character-aware Message** (Minimal): GOV.UK-style character count with live, throttled announcements.

### Settings page
1. **Autosave Inline** (Minimal): each field saves on blur; per-field "Saved" tick; undo toast.
2. **Card Save** (Fintech): grouped cards, each with its own Save enabled only when that card is dirty.
3. **Sticky Save Bar** (Scandinavian): one bottom bar slides up when anything is dirty, with Discard / Save.
4. **Danger Zone** (Brutalist): separated red-bordered section, typed-name confirmation.
5. **Split Nav** (Minimal/editorial): left section nav with scroll-spy, deep links to each section.
6. **Glass Panels** (Glass): frosted cards, unsaved dot on the nav item.
7. **Toggle Board** (Neumorphic/tactile): tactile switches for preferences with optimistic flip and rollback.
8. **Search Settings** (Sci-fi): settings search that highlights and scrolls to the match.
9. **Audit Trail** (Luxury): each change shows who and when, with revert.

### Form layout and validation (Field + Form)
1. **Top-label Stack** (Minimal): label above, description, field, error; default.
2. **Floating Label** (Glass): label floats on focus or fill (must stay a real `<label>`).
3. **Inline Grid** (Fintech): two-column label/field for dense admin forms.
4. **Summary-first** (Brutalist / GOV.UK style): error summary with links, strict copy.
5. **Reward-early Ticks** (Playful/organic): springy check on fix, gentle shake on blur error.
6. **Underline Fields** (Japanese / editorial): underline-only inputs with quiet focus.
7. **Pressed Inputs** (Neumorphic/tactile): inset fields that lift on focus.
8. **Retro Form** (Retro/Y2K): bevelled fields, blinking caret, stepped transitions.
9. **RTL / Regional** (Regional): mirrored layout, locale-aware number, phone and address formats.

---

## 5. The 5 most impressive interactions and why

1. **Passkey autofill in the username field (web.dev conditional mediation).** Passkeys appear in the same
   autofill dropdown as passwords, so sign-in can be one tap with no new UI to learn. It is invisible when not
   supported. Impressive because it removes a whole step without any extra visible UI.
2. **Reward early, punish late.** The error clears on the keystroke that fixes it; a new error appears only on blur.
   It is the single biggest perceived-quality gain in forms and costs almost nothing.
3. **Segmented date entry with range `commitBehavior` (React Aria).** You can type a date without opening a
   popover, arrow keys change each segment, and a half-finished range has a defined outcome on close (keep, clear,
   reset). It handles the edge case where most pickers quietly fail.
4. **Upload rows that go queued → uploading → processing → done, with per-file retry and crash recovery (Uppy).**
   The "processing" phase after 100% and restoring a queue after a reload are honest states that most pretty
   uploaders skip. The user always knows what is happening.
5. **Typed confirmation in a settings danger zone (Vercel-style, not re-verified).** The destructive button stays
   inert until the exact name is typed. Friction in the right place, nowhere else.
   Runner-up: the OTP box that fills all six digits from one paste and auto-submits.

---

## 6. Gap list vs our current components

Based on the context given (Combobox/Multi-select, Date Picker, File Upload, Stepper, Animated Button family, motion
tokens, tempo provider). Our source was not read for this report, so each item is "check, likely missing".

### Combobox / Multi-select
- Async options with debounce, abort of stale requests, and loading/empty/error states inside the list.
- `aria-activedescendant` navigation with a polite live-region count ("5 results").
- Create-on-enter ("Add 'foo'") with validation.
- Chip removal by Backspace, and announcement of removals.
- Form integration: hidden native input(s) with `name` so it submits without JS state, `required`, `Field.Error`.
- Virtualisation for long lists.

### Date Picker
- Segmented keyboard entry (type the date without opening the popover).
- Range `commitBehavior` for half-finished ranges; non-contiguous range support.
- Presets rail and natural-language input (chrono, lazy-loaded, `forwardDate`).
- `isDateUnavailable` with an explained reason (tooltip text also available to screen readers).
- Time zone prop and the client-side set to avoid hydration mismatch; date + time granularity.
- Native form names (`name`, `startName`, `endName`, ISO strings) and min/max validation through the shared Field.
- Locale: first day of week, RTL, non-Gregorian calendars.

### File Upload
- Accept vs reject state while dragging (by MIME), with the reason shown on drop.
- Paste support (focused zone plus optional page-level), and folder drops.
- Per-file state machine: queued, uploading (progress, ETA), processing, complete, error with retry, paused.
- Thumbnail generation with skeletons; image crop for avatar variant.
- A separate focusable "Choose files" button; keyboard-only path; live announcements ("3 files added, 1 rejected:
  too large").
- Pluggable transport (XHR progress, presigned URL, tus) through an `upload(file, { signal, onProgress })` prop.
- Restore after reload (optional), and an unsaved/uploading navigation guard.

### Stepper
- Per-step validation that blocks Next and focuses the first error or an error summary.
- Step state model: `complete`, `current`, `upcoming`, `error`, `skipped/optional`, `disabled`, with matching ARIA
  (`aria-current="step"`).
- Branching/conditional steps; Back keeps entered values; draft persistence and "resume".
- Focus management on step change (move focus to the step heading) and a polite "Step 2 of 4" announcement.
- URL sync of the current step (deep links and the browser Back button).

### Cross-cutting (no component exists yet)
- A shared `Field` (label, description, control, error) with Base UI-style data attributes, wired to RHF/TanStack/
  Conform through adapters.
- `ErrorSummary` (GOV.UK behaviour) and focus-first-error.
- `useFormDraft`, `useUnsavedChangesGuard`, `SaveStatus` (idle / saving / saved / failed, bound to our Animated
  Button), undo toast.
- Autofill styling for dark UI; autocomplete tokens on every auth block; OTP input.

---

## 7. "Done" checklists

Every component also needs: tokens only (colour, radius, motion 100–700 ms from our springs); `prefers-reduced-motion`
honoured through the tempo provider; off-screen animation paused; visible electric-blue focus ring on every
interactive part; works with no animation; RTL checked; registry entry plus docs with the a11y notes.

### Date Picker: done when
- [ ] Typing a date without opening the popover works (segments or parsed text), arrows change segments.
- [ ] Popover grid: arrow keys move days, PageUp/PageDown months, Home/End week edges, Enter selects, Esc closes and
      returns focus to the trigger.
- [ ] Range: hover preview, `commitBehavior` defined, min/max and unavailable dates with reasons.
- [ ] Presets and optional natural-language input (lazy chrono).
- [ ] Native form submit via `name`(s), ISO values; errors through the shared Field.
- [ ] Locale, first day of week, time zone, 12/24 h.
- [ ] Month change and selection announced; selected days have `aria-selected`; today marked non-visually too.

### File Upload: done when
- [ ] Click, keyboard (focusable button), drop, paste and folder drop all add files.
- [ ] Drag states: idle, active, accept, reject, disabled; reject reason shown and announced.
- [ ] Per-file: queued, uploading with %, processing, complete, error with retry, cancel, remove.
- [ ] Limits: type, size, count; rejection list with reasons.
- [ ] Image thumbnails with skeleton; non-images get a type icon.
- [ ] Transport is a prop with `AbortSignal` and `onProgress`; works with presigned URLs.
- [ ] Live region announces added, rejected, completed, failed; progress has `role="progressbar"` with values.
- [ ] Navigation guard while uploading; works inside a form with `required`.

### Stepper / wizard: done when
- [ ] Each step validates before Next; failure focuses the error summary or first invalid field.
- [ ] States complete / current / upcoming / error / optional / disabled, with `aria-current="step"`.
- [ ] Back keeps values; draft persistence optional; resume supported.
- [ ] Focus moves to the new step heading; "Step N of M" announced.
- [ ] Current step reflected in the URL (optional) and browser Back works.
- [ ] Final step uses the Animated Button submit states; the success screen replaces the form.

### Login + Signup: done when
- [ ] Correct `autocomplete` tokens: `username` (`username webauthn` with passkeys), `current-password`,
      `new-password`, `one-time-code`.
- [ ] Passkey conditional mediation behind feature detection; abort before a modal passkey flow.
- [ ] Show-password toggle is `type="button"` with a changing `aria-label`.
- [ ] No double entry; password rules shown up front and ticked live (the keystroke exception).
- [ ] OTP input: paste fills all boxes, auto-submits, resend timer announced.
- [ ] Buttons say what they do; disabled only after click; success navigates or removes the form.
- [ ] Dark-UI autofill styling.

### Newsletter / Waitlist: done when
- [ ] Single email field with `type="email"`, `autocomplete="email"`, label (visible or `sr-only`).
- [ ] Submit states idle / submitting / success / error; success replaces the form inline and is announced.
- [ ] Duplicate signup handled kindly ("You're already on the list").
- [ ] Optional position in line and referral link with a copy button that announces "Copied".
- [ ] Honeypot or similar bot protection without a CAPTCHA by default; consent text where required.

### Contact form: done when
- [ ] Labels above fields, required/optional marked in text, not only by colour or asterisk.
- [ ] Reward-early/punish-late validation; error summary on submit with focus.
- [ ] Character count on the message with throttled announcements.
- [ ] Rate-limit and honeypot hooks; server errors map back to fields.
- [ ] Success state replaces the form and states what happens next.

### Settings page: done when
- [ ] Chosen save model is explicit: autosave (per-field status + undo toast) or manual (dirty tracking per card or
      sticky bar).
- [ ] Dirty state visible (dot on nav, enabled Save) and `beforeunload` + router guard when dirty.
- [ ] Optimistic updates roll back with a visible error.
- [ ] Danger zone separated, with typed confirmation and a clear statement of what is lost.
- [ ] Section nav with scroll-spy and deep links; focus lands on the section heading.

### Form layout and validation: done when
- [ ] Shared Field with label, description (`aria-describedby`), error (`aria-invalid`, linked), data attributes
      `data-dirty/touched/valid/invalid/filled/focused/disabled`.
- [ ] Default timing: blur-if-filled, revalidate on change after an error, empty required on submit.
- [ ] Async validation with pending state, debounce, stale-response drop.
- [ ] Server errors accepted by field `name`.
- [ ] Error summary component and focus-first-error option.
- [ ] Error enter animation only on state change (keyed by error text), never on every render; no shake under reduced
      motion.
- [ ] Adapters or docs for React Hook Form, TanStack Form and Conform.

---

## Sources read this session

- https://design-system.service.gov.uk/patterns/validation/
- https://design-system.service.gov.uk/components/error-summary/
- https://www.smashingmagazine.com/2022/09/inline-validation-web-forms-ux/
- https://www.nngroup.com/articles/errors-forms-design-guidelines/
- https://web.dev/articles/sign-in-form-best-practices
- https://web.dev/articles/passkey-form-autofill
- https://react-hook-form.com/docs/useform
- https://tanstack.com/form/latest/docs/framework/react/guides/validation
- https://conform.guide/validation
- https://base-ui.com/react/components/form and /field
- https://react-aria.adobe.com/DateRangePicker
- https://react-aria.adobe.com/DropZone
- https://github.com/gpbl/react-day-picker
- https://ui.shadcn.com/docs/components/calendar
- https://github.com/wanasit/chrono
- https://github.com/calcom/cal.com
- https://github.com/transloadit/uppy and https://uppy.io/docs/dashboard/
- https://github.com/react-dropzone/react-dropzone
- https://docs.stripe.com/payments/elements (overview only)
- https://animate-ui.com/docs
- Search results only (not opened): Baymard inline validation, 21st.dev uploaders, Awwwards inspiration pages.
- Not read: Cult UI, Mobbin, Page Flows, Linear, Vercel, Notion, Supabase, Resend, Mercury, Attio, Airbnb, Revolut,
  Arc (product behaviour marked "not re-verified").
