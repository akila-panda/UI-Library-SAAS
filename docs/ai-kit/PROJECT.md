# Project overview

## What it is
An animated React UI component library sold as a SaaS. It competes with Magic UI, Aceternity and React Bits.
Built by a solo founder (~20 hrs/week, under $50/month). The name is not final; it is chosen last.

## Business
- Free components: MIT licence. Pro: templates and blocks.
- Pricing: $99 launch / $149 Pro / $499 Team (10 seats).
- Payments: Polar (primary), Creem (backup). Polar license keys, no auth or DB at launch.
- Launch scope (fixed): 30 components + 20 sections + 50+ Pro blocks + 3 templates.
- Never copy competitor code or designs.

## Stack
- React, Tailwind v4 + tw-animate-css, Motion.
- Turborepo + pnpm 11, Node 22 (`.nvmrc`).
- Docs: Next.js 16 + Fumadocs in `apps/www` (port 3010).
- Distribution: shadcn registry (`registry.json` → `apps/www/public/r`, namespace `@ui-library`).
- Tests: Playwright (`tests/`), CI on GitHub Actions (ubuntu-24.04).

## Layout
- `packages/shared`: `tokens.css` (motion), `theme.css` (colours), `motion.ts`.
- `packages/react/src/<category>/<name>/{index.tsx,demo.tsx,meta.json}`; categories are landing, dashboard, sections, pages.
- `packages/react/src/lib/`: `utils.ts`, `hooks.ts` (useInView, useActive, usePrefersReducedMotion, useSeededRandom, useResizeObserver, useDirection…).
- `pro/`: gitignored Pro code.
- `docs/`: PLAN, ROADMAP, SPECS, COMPONENTS, COMPETITORS; `docs/ai-kit/`: prompts and trackers for parallel AI chats.

## Design
Dark, off-black, violet primary, electric-blue focus ring, Geist font. Motion is precise, calm and fast,
uses tokens only (durations 100–700 ms, springs snappy/gentle/playful), honours reduced motion, and pauses off-screen.

## How we work
- Other AI chats build in parallel with the ai-kit (`START.md`, `BUILD-PROMPT.md`, `DESIGN-DIRECTIONS-*.md`); zips are merged with `scripts/integrate-batches.py`.
- Trackers: `STATUS.md` (one-page), `PROGRESS.md` (U-upgrades), `CHECKLIST.md` (original 111 items).
- Low token budget: build components first; demos, docs and tests later in other chats.

## Components we have (37)

### Landing (15)
Bento Grid, Magnetic Button, Aurora Background, Flip Words, Number Ticker, Wavy Background, Marquee,
Gradient Text, Confetti, Border Beam, Floating Navbar, Timeline, Sparkles, Dot Pattern, Animated Beam.

### Dashboard (15)
Data Table, Charts, Pagination, Stepper, Calendar, Tooltip, Dialog, Dashboard Shell + Sidebar,
File Upload, Date Picker, Toast, Empty State, Stat / KPI Card, Progress, Combobox / Multi-select.

### Sections (7)
Hero A Centered, Hero B Split, Hero C Product Demo, Pricing, Testimonials, Features, FAQ.

## In progress
- Upgrades (U-items): U0 hooks verified; U1–U7, U10–U12 built, not verified; U8, U9, U13–U37 not built.

## Next
1. Sections 38–50: CTA, Logo Cloud, Footer, Stats, Comparison Table, Newsletter/Waitlist, Login + Signup,
   Contact, Settings, Dashboard Overview, Changelog, 404/Error, Team.
2. Remaining U-upgrades.
3. Pro blocks (first 5: Hero E waitlist, Hero D mesh + dashboard mock, Stats C metric bento, Bento showcase, CTA C split + image).
4. Templates: SaaS landing, analytics dashboard app, fintech app.
