# Design directions: U31–U35 (research phase 7)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U31 Hero A: Centered:
- KEEP the narrow text column: pill → h1 → one-sentence subcopy → CTAs → proof → product frame. The h1 is real text in the first paint (it is the LCP element); the word reveal is a transform/opacity layer on top, never `visibility: hidden` or JS-gated, and the heading keeps one accessible string.
- ADD announcement pill with a Gradient Text shimmer that runs once, then rests; the pill is a real link with a visible arrow that nudges 2px on hover.
- ADD dual CTA: primary uses Magnetic (fine pointers only, press snaps still), secondary is a text/outline link. Optional email/URL input variant (one field, inline validation, no layout shift).
- ADD proof row: avatar stack (initials fallback) + rating + "Loved by N teams" as text, with N formatted by Intl; optional logo strip underneath, quiet and muted.
- ADD product frame below: starts above the fold on desktop, real-data screenshot or Stat Card/Charts mock, soft glow from the primary token (static, one layer), `aspect-ratio` reserved so nothing shifts. Background `aurora | dots | rays`, masked into the surface.
- SIGNATURE "headline lands, frame rises": words settle at stagger.base (capped by stagger.maxItems), then the product frame rises distance.reveal and its hairline border brightens to ring/40 once.
- Every string via props. Reduced motion: everything visible immediately, no shimmer, no rise.

## Design direction for U32 Hero B: Split + Visual:
- ADD browser-frame wrapper (original chrome, light/dark via tokens, address bar text optional, hairline border, one soft shadow). The visual reserves its aspect ratio; the image keeps explicit width/height and `fetchPriority="high"` (already set), and the frame never blocks the LCP text.
- ADD pointer tilt toward the cursor: max about 4°, fine pointers only, spring.gentle, off on touch and keyboard; the tilt wrapper is separate from the focusable content so hit areas stay still.
- ADD floating stat chips (2–3) that enter staggered (stagger.base, distance.reveal), each with an icon + text value; decorative copies are aria-hidden and the same facts appear in visible text for screen readers. Chips never cover the primary CTA on mobile.
- ADD logo strip under the CTAs, and `mobileOrder: 'visual-first' | 'text-first'` (default text-first so the headline is the first thing on small screens).
- CHANGE dashboard-mock variant: build it from Stat Card and Charts instead of hand-drawn bars; key chart bars by datum, not index.
- SIGNATURE "frame settles": the browser frame lands with one spring.gentle, then the chips pop into their anchor points one by one.
- Reduced motion: no tilt, chips fade only.

## Design direction for U33 Hero C: Product Demo:
- ADD video variant: poster (light/dark posters), play button that opens a dialog with the lazily mounted player (MP4 / YouTube / Loom via no-cookie embed); never autoplay with sound; `label` and `caption` required for the accessible name; focus returns to the poster button on close; Esc closes.
- CHANGE inline video: `preload="metadata"` stays; load the source only when near the viewport; muted looping demo (one per page) pauses off-screen, when the tab is hidden and under reduced motion (poster = last frame). Replace the hand-written visibility listener with useActive and show a visible play/pause control (WCAG 2.2.2).
- ADD chapter markers option: buttons under the frame ("Create → Share → Review") that seek the video, with the active chapter highlighted by a sliding indicator.
- ADD 3D tilt variant: layered parallax (2–3 layers, max about 6°, fine pointers only) with a glare sweep that is a single gradient layer; `device: 'laptop' | 'phone' | 'none'` with original frames drawn from tokens.
- KEEP the logos marquee under the demo; its pause control stays and uses `aria-pressed`.
- SIGNATURE "play remembers": the play button grows from the poster's centre on hover and, on click, the dialog opens from that point (shared layout, spring.gentle).
- Reduced motion: no parallax, no glare; poster plus play button only.

## Design direction for U34 Pricing:
- ADD billing toggle with a sliding thumb and the saving on the toggle itself ("Save 20%"), plus a clear unit line under each price: "per seat / month, billed annually $180". The toggle changes the displayed monthly equivalent and the total commitment, never one without the other. The existing `role="status"` announcement stays and names the billing change.
- ADD prices as odometer digits (Number Ticker `odometer`), reserved width, last digit lands first; currency via Intl (`currency` selector + `locale`), VAT/GST note slot and a regional/PPP note slot.
- ADD per-seat slider (keyboard steppable, value text announced, total shown next to the CTA) and a "Everything in <previous plan>, plus" feature list that only shows what changes. Feature tooltips use the shared Tooltip; no essential information only in a tooltip.
- ADD featured tier: one only, Border Beam shine variant plus a "Most popular" badge (text); all cards keep equal size. Money-back note and FAQ link under the grid.
- CHANGE comparison table: sticky header row and first column, collapses into per-plan accordions on mobile, real `<table>` with scope attributes on desktop.
- SIGNATURE "price settles": on toggle the old price slides up and out while digits roll in, then the saving badge pulses once at ring/40.
- Reduced motion: digits jump, beam static, thumb jumps.

## Design direction for U35 Testimonials:
- ADD `variant: 'masonry' | 'marquee' | 'spotlight'`. Masonry: columns with equal gutters, 3–6 readable quotes by default and a "Show more" for larger sets. Spotlight: one large quote with a switcher (real buttons, arrows, dot tabs, keyboard); advances only on user action.
- ADD card anatomy: avatar (initials fallback), name, role, company, star rating as text ("5 out of 5"), verified badge and source icon (generic X, LinkedIn, G2, Product Hunt) as a real link when `url` is given; `<blockquote>` + `<cite>` markup, no fake Review schema.
- ADD "Read more" expand for long quotes: line-clamp with a measured height transition (duration.base), button announces expanded state, no layout jump for neighbours (masonry reflow is animated with layout).
- CHANGE marquee: two rows moving in opposite directions, pause on hover, focus-within and a visible pause button (WCAG 2.2.2); stops entirely under reduced motion and off-screen (useActive). Replace the hand-written visibility listener and index keys; RTL reverses direction.
- ADD rating summary above the wall ("4.9 from 1,240 reviews") with source badges as text.
- SIGNATURE "quote lifts": hovering or focusing a card lifts its hairline border to ring/40 and dims the neighbours to 0.7 opacity (duration.base); the spotlight variant cross-fades quotes with a distance.reveal ÷ 2 slide.
- Content from props/JSON only. Reduced motion: no marquee, static wrapped rows.
