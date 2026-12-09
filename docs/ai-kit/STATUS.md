# Status checklist

One page: what is built, what is being improved, what to build next.
Detail lives in `CHECKLIST.md` (original 111 items), `PROGRESS.md` (U-upgrade tracker) and
`DESIGN-DIRECTIONS-*.md` (research per upgrade).

Legend: `[x]` done · `[~]` built, not verified · `[ ]` not started

**Last checked:** typecheck, lint, registry build and Playwright (286 passed, 33 skipped) pass on Node 22.

---

## 1. Built: 37 of 50 launch items

### Landing components (15/15)
- [x] 1 Bento Grid · [x] 2 Magnetic Button · [x] 3 Aurora Background · [x] 4 Flip Words · [x] 5 Number Ticker
- [x] 6 Wavy Background · [x] 7 Marquee · [x] 8 Gradient Text · [x] 9 Confetti · [x] 10 Border Beam
- [x] 11 Floating Navbar · [x] 12 Timeline · [x] 13 Sparkles · [x] 14 Dot Pattern · [x] 15 Animated Beam

### Dashboard components (15/15)
- [x] 16 Data Table · [x] 17 Charts · [x] 18 Pagination · [x] 19 Stepper · [x] 20 Calendar
- [x] 21 Tooltip · [x] 22 Dialog · [x] 23 Dashboard Shell + Sidebar · [x] 24 File Upload · [x] 25 Date Picker
- [x] 26 Toast · [x] 27 Empty State · [x] 28 Stat / KPI Card · [x] 29 Progress · [x] 30 Combobox / Multi-select

### Sections (7/20)
- [x] 31 Hero A Centered · [x] 32 Hero B Split · [x] 33 Hero C Product Demo · [x] 34 Pricing
- [x] 35 Testimonials · [x] 36 Features · [x] 37 FAQ

### Shared
- [x] U0 Shared hooks (`lib/hooks.ts`): verified

---

## 2. Improvements in progress (U-upgrades)

Research for U1–U37 is done. Build one item per reply with `BUILD-PROMPT.md`.

### Built, needs your visual check in the docs
- [~] U1 Bento Grid · [~] U2 Magnetic Button · [~] U3 Aurora · [~] U4 Flip Words · [~] U5 Number Ticker
- [~] U6 Wavy Background · [~] U7 Marquee · [~] U10 Border Beam · [~] U11 Floating Navbar · [~] U12 Timeline

### Not built yet
- [ ] U8 Gradient Text · [ ] U9 Confetti
- [ ] U13 Sparkles · [ ] U14 Dot Pattern · [ ] U15 Animated Beam
- [ ] U16 Data Table · [ ] U17 Charts · [ ] U18 Pagination · [ ] U19 Stepper · [ ] U20 Calendar
- [ ] U21 Tooltip · [ ] U22 Dialog · [ ] U23 Shell · [ ] U24 File Upload · [ ] U25 Date Picker
- [ ] U26 Toast · [ ] U27 Empty State · [ ] U28 Stat Card · [ ] U29 Progress · [ ] U30 Combobox
- [ ] U31 Hero A · [ ] U32 Hero B · [ ] U33 Hero C · [ ] U34 Pricing · [ ] U35 Testimonials
- [ ] U36 Features · [ ] U37 FAQ

### Known defects to fix inside those upgrades
- [ ] Hydration risks: Sparkles (`Math.random`), Calendar and Date Picker (`new Date()` in render), Dialog and Toast (`document.dir` in render)
- [ ] Replace hand-rolled visibility, RTL and reduced-motion code with the U0 hooks (Dot Pattern, Beam, Charts, Data Table, Calendar, Shell, Date Picker, Toast, Progress, Hero Demo, Testimonials)
- [ ] Index keys: Charts, Testimonials stars, Hero Split bars
- [ ] Border Beam still branches markup on reduced motion
- [ ] SPECS.md rows for 31–37 are one line each: add prop tables, a11y and reduced-motion notes as each is upgraded

### Open decisions
- [ ] Flip Words default: keep `flip` or switch to slide + blur?
- [ ] Keep or gate the `/test-hooks` page?
- [ ] FAQ: confirm Google FAQPage rich-result eligibility before shipping JSON-LD

---

## 3. Still to build for launch (13 sections + Pro + templates)

### Sections (0/13)
- [ ] 38 CTA · [ ] 39 Logo Cloud · [ ] 40 Footer · [ ] 41 Stats · [ ] 42 Comparison Table
- [ ] 43 Newsletter / Waitlist · [ ] 44 Login + Signup · [ ] 45 Contact · [ ] 46 Settings
- [ ] 47 Dashboard Overview · [ ] 48 Changelog · [ ] 49 404 / Error · [ ] 50 Team

### Pro blocks (0/58, launch needs 50+). First 5 approved
- [ ] Hero E waitlist · [ ] Hero D mesh + dashboard mock · [ ] Stats C metric bento
- [ ] Bento product showcase · [ ] CTA C split + image
- [ ] The other 53 (see `CHECKLIST.md` → Pro blocks)

### Templates (0/3)
- [ ] T1 SaaS landing · [ ] T2 Analytics dashboard app · [ ] T3 Fintech app

---

## 4. Proposed new components (from the Magic UI / Motion Primitives gap analyses, not yet adopted)

### P1 candidates
- [ ] Blur Fade / Reveal group · [ ] Text Animate / Text Effect · [ ] Typing Animation
- [ ] Shimmer Button · [ ] Rainbow Button · [ ] Interactive Hover Button · [ ] Shine Border · [ ] Magic Card
- [ ] Animated List · [ ] Dock · [ ] Globe · [ ] Terminal · [ ] Hero Video Dialog
- [ ] Device mocks (Safari / iPhone / Android) · [ ] Avatar Circles · [ ] Orbiting Circles · [ ] Icon Cloud
- [ ] Tweet / Social Card · [ ] Circular Progress · [ ] Scroll Progress · [ ] Theme Toggler
- [ ] Text Reveal · [ ] Meteors
- [ ] Accordion · [ ] Disclosure · [ ] Animated Background (sliding highlight) · [ ] Transition Panel
- [ ] Morphing Dialog (folds into U22) · [ ] Popover · [ ] Carousel · [ ] Sliding Number · [ ] Image Comparison

### P2 candidates
- [ ] Spotlight / Glow · [ ] Tilt · [ ] Cursor · [ ] Toolbar · [ ] Text Morph / Scramble / Shimmer
- [ ] Grid and pattern backgrounds · [ ] Particles · [ ] Code Comparison · [ ] File Tree · [ ] Lens · [ ] Progressive Blur

---

## 5. Recommended order

1. [ ] Visually check U1–U7, U10–U12 in the docs; mark them verified in `PROGRESS.md`
2. [ ] Build U8 Gradient Text, U9 Confetti
3. [ ] Build Blur Fade / Reveal and Text Animate (sections 38–50 and Pro blocks use them everywhere)
4. [ ] Build sections 38–50 (launch-critical; 13 left)
5. [ ] U13–U37 upgrades, landing first (they show on the marketing site), dashboard next
6. [ ] First 5 Pro blocks, then the rest to 50+
7. [ ] Templates T1–T3
8. [ ] Remaining gap-analysis components, as time allows (decide which are in launch scope)
