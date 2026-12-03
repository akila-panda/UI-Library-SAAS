# Build Catalog (launch scope)

Full specs live in `docs/SPECS.md` (items 1–50). Status: ✅ done · ⬜ to do.
**Batch** = a unit of work to give one AI chat. Don't give the same batch to two AIs.

## A. Free components: Landing (15)

| # | Component | Path | Types / variants | Tech | Effort | Batch |
|---|---|---|---|---|---|---|
| 1 | Bento Grid | `landing/bento-grid` | default · glass · outline; colSpan 1–3, rowSpan 1–2 | motion | Low | L1 |
| 2 | Magnetic Button ✅ | `landing/magnetic-button` | solid · outline · ghost; sm/md/lg | motion, Radix Slot | Low | done |
| 3 | Aurora Background | `landing/aurora-background` | colors, speed, softness, intensity | CSS only | Low | L1 |
| 4 | Flip Words | `landing/flip-words` | flip · fade · blur · slide | motion | Low | L1 |
| 5 | Number Ticker | `landing/number-ticker` | prefix/suffix, decimals, locale | motion, Intl | Low | L1 |
| 6 | Wavy Background | `landing/wavy-background` | slow · fast; waveCount, amplitude | canvas + noise | Med | L2 |
| 7 | Marquee | `landing/marquee` | left · right · up · down; fade edges | CSS | Med | L2 |
| 8 | Gradient Text | `landing/gradient-text` | animated · static; as span/h1–h6/p | CSS | Low | L2 |
| 9 | Confetti | `landing/confetti` | square · circle · star · emoji; ConfettiButton | canvas-confetti | Low | L2 |
| 10 | Border Beam | `landing/border-beam` | reverse, delay, colorFrom/To | CSS offset-path | Low | L2 |
| 11 | Floating Navbar | `landing/floating-navbar` | pill · underline indicator; mobile sheet | motion | Med | L3 |
| 12 | Timeline | `landing/timeline` | left · alternate; sticky dates | motion / scroll-driven CSS | Med | L3 |
| 13 | Sparkles | `landing/sparkles` | text · background | canvas | Med | L3 |
| 14 | Dot Pattern | `landing/dot-pattern` | dots · grid · cross; fade none/radial/top/bottom; glow | SVG | Low | L3 |
| 15 | Animated Beam | `landing/animated-beam` | curved, dotted, reverse; integrations-hub preset | SVG | Med | L3 |

## B. Free components: Dashboard (15)

| # | Component | Path | Types / variants | Tech | Effort | Batch |
|---|---|---|---|---|---|---|
| 16 | Data Table | `dashboard/data-table` | compact · default; select, sort, filter, CSV, server mode | TanStack Table | High | D1 |
| 17 | Charts | `dashboard/charts` | area · bar · line · donut · sparkline | Recharts | High | D2 |
| 18 | Pagination | `dashboard/pagination` | numbers · simple · load-more | motion | Low | D1 |
| 19 | Stepper | `dashboard/stepper` | horizontal · vertical; clickable | motion | Low | D3 |
| 20 | Calendar | `dashboard/calendar` | month · week · day | date-fns | High | D4 |
| 21 | Tooltip | `dashboard/tooltip` | default · inverse; arrow; 4 sides | Radix Tooltip | Low | D3 |
| 22 | Dialog | `dashboard/dialog` | center · sheet · drawer; sm–xl, full | Radix Dialog | Low | D5 |
| 23 | Dashboard Shell + Sidebar | `dashboard/shell` | collapsible; nested nav; badges | motion | Med | D1 |
| 24 | File Upload | `dashboard/file-upload` | dropzone · button · avatar | motion | Med | D5 |
| 25 | Date Picker | `dashboard/date-picker` | single · range · multiple; presets | date-fns, Radix Popover | Med | D4 |
| 26 | Toast | `dashboard/toast` | success · error · loading · promise; 6 positions | Sonner | Low | D5 |
| 27 | Empty State | `dashboard/empty-state` | default · search · error · first-run; sm/md/lg | motion | Low | D3 |
| 28 | Stat / KPI Card | `dashboard/stat-card` | trend up/down/auto; sparkline | uses #5 + #17 | Low | D2 |
| 29 | Progress | `dashboard/progress` | bar · circle · steps; indeterminate | motion | Low | D3 |
| 30 | Combobox / Multi-select | `dashboard/combobox` | single · multiple; searchable, creatable, async | cmdk, Radix Popover | Med | D4 |

## C. Free sections (20 × 2 variants = 40)

Built from A + B. Content comes in through props (no hard-coded copy). Forms: react-hook-form + zod.

| # | Section | Path | Variant 1 | Variant 2 | Batch |
|---|---|---|---|---|---|
| 31 | Hero A: Centered | `sections/hero-centered` | aurora bg | dots bg | S1 |
| 32 | Hero B: Split | `sections/hero-split` | image | dashboard mock | S1 |
| 33 | Hero C: Product demo | `sections/hero-demo` | video | 3D tilt | S1 |
| 34 | Pricing | `sections/pricing` | 3-tier | 2-tier + comparison | S2 |
| 35 | Testimonials | `sections/testimonials` | masonry | marquee | S2 |
| 36 | Features | `sections/features` | bento | icon grid | S2 |
| 37 | FAQ | `sections/faq` | accordion | 2-column | S3 |
| 38 | CTA | `sections/cta` | banner | card | S3 |
| 39 | Logo Cloud | `sections/logo-cloud` | grid | marquee | S3 |
| 40 | Footer | `sections/footer` | 4-column | minimal | S3 |
| 41 | Stats | `sections/stats` | row | cards | S4 |
| 42 | Comparison Table | `sections/comparison` | us-vs-them | plan matrix | S4 |
| 43 | Newsletter / Waitlist | `sections/waitlist` | inline | full-page | S4 |
| 44 | Login + Signup | `pages/auth` | card | split screen | S5 |
| 45 | Contact | `sections/contact` | form + map | form + info | S5 |
| 46 | Settings | `pages/settings` | tabs | sidebar | S5 |
| 47 | Dashboard Overview | `pages/dashboard` | analytics | SaaS admin | S6 |
| 48 | Changelog | `pages/changelog` | timeline | cards | S6 |
| 49 | 404 / Error | `pages/error` | 404 | 500 | S6 |
| 50 | Team | `sections/team` | grid | carousel | S6 |

## D. Pro blocks (proposed: 58, target 50+)

One block = one extra section variant or one premium section. Private repo; installs through the
licence-gated registry. *Proposal: edit freely before building.*

**Extra variants of free sections (39)**

| Section | Pro variants |
|---|---|
| Hero | C video background · D gradient mesh + dashboard mock · E waitlist hero · F integrations-hub hero |
| Pricing | C usage slider · D per-seat calculator · E enterprise / contact sales |
| Testimonials | C video testimonials · D single-quote carousel · E social-post wall |
| Features | C tabs + screenshots · D sticky scroll story · E alternating rows · F feature timeline |
| FAQ | C searchable · D categorised |
| CTA | C split + image · D app download · E gradient-border card |
| Logo Cloud | C logos + stats · D animated beam hub |
| Footer | C mega footer · D CTA footer |
| Stats | C metric bento |
| Comparison | C collapsible feature matrix |
| Waitlist | C countdown launch |
| Auth | C magic link / OTP · D multi-step onboarding |
| Contact | C booking (calendar) |
| Settings | C billing · D team members · E notifications · F API keys |
| Dashboard | C e-commerce admin · D CRM · E fintech overview |
| Changelog | C public roadmap |
| Error | C maintenance page |
| Team | C careers / jobs |

**Premium sections (19)**
Bento product showcase · Integrations directory · Security & trust · Blog index · Blog post ·
About page · Product tour · Kanban board · Inbox / mail app · Invoice page · Transactions list ·
Cart drawer + checkout · Product detail page · Order history · Notification centre ·
Command palette · Empty-states pack · Onboarding checklist · Usage & billing meter.

## E. Pro templates (3)

| # | Template | Built from |
|---|---|---|
| T1 | SaaS landing page | Hero A/C, Logo Cloud, Features (bento + sticky story), Stats, Testimonials, Pricing, FAQ, CTA, Footer, Auth, Changelog, 404 |
| T2 | Analytics dashboard app | Shell, Dashboard Overview, Data Table, Charts, Date Picker, Settings (all tabs), Notification centre, Command palette, Empty states |
| T3 | Fintech app | Shell, fintech overview, Transactions list, Invoice page, Stat Cards, Charts, billing, Onboarding checklist, Auth (OTP) |

Each template is a full Next.js app: real routing, dark/light, RTL-ready, mock data in `/data`.

## Suggested parallel batches
| Batch | Items | Depends on |
|---|---|---|
| L1 | 1, 3, 4, 5 | — |
| L2 | 6–10 | — |
| L3 | 11–15 | — |
| D1 | 16, 18, 23 | — |
| D2 | 17, 28 | 5 |
| D3 | 19, 21, 27, 29 | — |
| D4 | 20, 25, 30 | — |
| D5 | 22, 24, 26 | — |
| S1–S6 | sections, as above | the components each section uses |
| P* | Pro blocks, about 5 per chat | their base section |
