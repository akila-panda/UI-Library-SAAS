# Roadmap (v4 — 3 Dec 2026)

Dev starts Wed 10 Dec 2026. Full scope at launch (no cuts). Launch target: **Thu 4 Mar 2027** (12 weeks; about 240+ build hours at ~20 hrs/week).

## Week 0 — Planning (3–9 Dec)
- [x] Business decisions
- [x] Tech stack
- [x] Component research → COMPONENTS.md
- [x] Competitor audit → COMPETITORS.md
- [x] Specs → SPECS.md
- [x] Docs consistency pass (specs use motion tokens; Storybook, auth and DB dropped)
- [x] Polar license keys confirmed in docs (validate API, activation limits)
- [ ] Polar payout: Sri Lankan USD bank account
- [ ] IRD registration / accountant call
- [ ] Name + domain + GitHub org (decided last; check Kinly → Orvo → Nila); transfer this repo

## Launch Scope (full)
- 30 components (15 Landing + 15 Dashboard, incl. Empty State)
- 20 free sections × 2 variants
- Pro: 50+ blocks (block = one extra section variant or premium section; proposed list of 58 in `docs/ai-kit/CATALOG.md`) + 3 templates (SaaS landing, analytics dashboard app, fintech app)
- MCP wrapper + agent-ready registry
- Any new items get added on top; nothing is removed.

## Hours
~20 hrs/week; ~12 hrs/week from 24 Dec to 1 Jan (weeks 3–4). Week 12 is the buffer that absorbs the gap.

Numbering follows SPECS.md / CATALOG.md. Everything is built here too; other AIs' versions get compared against ours.

## Weeks 1–12
| Week | Dates | Build | Pro blocks | Marketing |
|---|---|---|---|---|
| 1 | 10–16 Dec | ✅ Monorepo, docs shell, motion tokens, registry (done 3 Dec; deploy waits on name/domain) | — | X account, first clip |
| 2 | 17–23 Dec | Landing 1–5 (SPECS.md order: Bento, Aurora, Flip Words, Number Ticker; Magnetic ✅) | 5: Hero E waitlist, Hero D mesh + dashboard mock, Stats C metric bento, Bento showcase, CTA C split + image | Waitlist page, 2 clips |
| 3 | 24–30 Dec (~12 h) | Landing 6–10 | 3 | 1 clip |
| 4 | 31 Dec–6 Jan (~12 h to 1 Jan) | Landing 11–15 | 3 | 2 clips |
| 5 | 7–13 Jan | Dashboard: Shell, Data Table, Pagination | 6 | 2 clips |
| 6 | 14–20 Jan | Dashboard: Charts, Stat Card, Stepper, Progress, Tooltip | 6 | 2 clips |
| 7 | 21–27 Jan | Dashboard: Calendar, Date Picker, Dialog, Toast, File Upload, Combobox, Empty State | 6 | 2 clips |
| 8 | 28 Jan–3 Feb | Sections 31–40; Template 1 (SaaS landing); apply to Polar (rejected → Creem), confirm license keys in dashboard | 6 | llms.txt, agent docs |
| 9 | 4–10 Feb | Sections 41–50 | 6 | 10 beta users (recruit from week 6) |
| 10 | 11–17 Feb | Templates 2–3 (analytics dashboard, fintech); MCP wrapper | 6 | Beta feedback |
| 11 | 18–24 Feb | Polar license-key registry auth; legal pages; a11y + mobile/Safari pass | 6 | README GIF, Show HN + PH drafts |
| 12 | 25 Feb–3 Mar | Buffer: holiday catch-up, scope freeze, bug fixes | catch-up | X thread, testimonials |
| Launch | Thu 4 Mar | — | 53 total | Show HN + X thread |
| 13–14 | Mar | Fixes | — | Product Hunt; newsletter pitches |

## Month 2–3 (post-launch)
- More Pro templates and blocks
- Affiliates
- SEO component pages

## Month 4+
- AI Agent UI kit (Tool-call Card, agent timeline, approval dialog)
- Fintech + E-commerce kits
- RTL module, then Japan
- Vue port
- AI generator (credit packs)
