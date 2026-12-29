# Customers, pain, pricing and GTM: "The design system your AI agents follow"

Research date: 2026-12-09. Method: web search plus page reads. Prices were read from vendor pages where noted ("official"). Anything taken from aggregators or search snippets only is marked **unverified**. Willingness-to-pay figures and recommendations are **my judgment**, not measured data.

---

## 0. Executive summary

- **The pain is real and now has numbers attached.** Agents drift off-system ("on-brand at a glance, off-system underneath"), and AI-built UI fails accessibility badly. AudioEye had five AI tools build 15 sites, and all 15 failed WCAG Level A. Deque surveyed engineering leaders: 88% trust the accessibility of their AI code, yet 64% name accessibility as a top driver of rework.
- **The "context" half is getting crowded. The "verify" half is not.** Figma, Storybook/Chromatic, zeroheight, Knapsack, Builder.io, Lovable, v0 and 21st.dev all ship an MCP server or a design-system feed for agents. Few of them sell an automated check that the agent's output used the system correctly, met accessibility rules and is production-grade. ZURB's July 2026 piece says it plainly: "Writing the rules is not the same as following them." **Lead with verify. Treat the registry/MCP as the delivery mechanism, not the product.**
- **Two pricing units are already established in this category: design systems (brands) and checks (runs or snapshots).** zeroheight caps MCP calls per month. Builder.io caps the number of design systems per plan. Chromatic bills per snapshot. Agents don't hold seats, so pricing per seat fits poorly. **Recommendation:** charge a flat workspace fee scaled by brands/themes, with verify runs included and overage billed per run.
- **Best first segment: digital agencies and dev shops that build for many brands (shadcn/Tailwind/Next shops already using Claude Code or Cursor).** The owner signs, the sales cycle is short, multi-brand is the core of their work, and every client handoff needs an accessibility answer. Startups come second, and enterprise design-system teams third (the strongest evidence of pain, but long cycles, SOC 2 requirements, and incumbents).
- **The Tailwind lesson.** In January 2026 Adam Wathan reported docs traffic down about 40% since early 2023 and revenue down close to 80%. Tailwind Labs then joined Shopify (September 2026) and closed new sign-ups for Tailwind Plus. A one-time component kit sold through docs traffic doesn't survive AI-mediated discovery. Sell something agents *call* (registry, MCP, verify in CI) on a recurring basis.

---

## 1. Personas and evidence of pain

### (a) Startups and scale-ups using coding agents
- **Pain:** generic "vibe-coded" look, components reinvented on every task, drift that nobody reviews. Agents "approximate" because they lack real access to the components and tokens ([Superdesign](https://superdesign.dev/blog/ai-design-system-drift)). A Design Systems Collective author's agent ignored the whole component library despite CLAUDE.md and DESIGN.md being in place ([post](https://www.designsystemscollective.com/i-gave-my-agent-claude-md-and-design-md-it-ignored-my-entire-component-library-c6d7e9be34d4)). The "every app looks the same" look (Inter, purple gradient, rounded cards, bento grid) is widely mocked ([dev.to, indigo-500](https://dev.to/alanwest/why-every-ai-built-website-looks-the-same-blame-tailwinds-indigo-500-3h2p), [GeekyAnts](https://geekyants.com/blog/why-everything-your-ai-builds-looks-the-same), [uxdesign.cc "AI design isn't ugly, it's fluent"](https://uxdesign.cc/ai-design-isnt-ugly-it-s-fluent-and-that-s-the-problem-131b2f4eb78c)). Someone built a "uislop" scoring CLI to measure it ([dev.to](https://dev.to/alexander_mia_9/i-got-sick-of-my-claude-code-ui-slop-so-i-crystallized-it-into-a-go-cli-2hni)).
- **Budget owner:** CTO or founder (under about 50 people), or head of frontend. Paid by card, no procurement.
- **Already paying for:** Cursor Teams ($40/seat monthly, Premium $120), Claude Team ($25 to $125/seat), v0 Plus ($30/user), Figma, Vercel, possibly a one-time kit (Untitled UI, shadcnblocks).
- **Trigger:** first designer hire, a rebrand, a fundraise or launch where polish matters, the first enterprise customer asking for a VPAT or accessibility statement.
- **Willingness to pay (my judgment):** $50 to $300/month. They are price sensitive and can choose to "write a better CLAUDE.md" instead.

### (b) Enterprise design-system teams
- **Pain (strongest evidence):** ZURB Radar, "Your Agent Isn't Listening, and Nobody's Checking" (July 2026). It cites research where the best model followed fewer than a third of instructions in full, and describes Intuit's eight-agent pipeline with an evaluate stage that checks tokens and accessibility ([link](https://radar.zurb.com/article/your-agent-isnt-listening-and-nobodys-checking)). O'Reilly argues the design system is now the "control plane" for AI-generated UI ([link](https://www.oreilly.com/radar/the-design-system-as-the-control-plane-for-ai-generated-ui/)). Into Design Systems' 2026 conference (1,000+ attendees) was themed around agents as "first-class consumers" of design systems, with a talk from GitHub's Jan Six on systems agents can operate on ([recap](https://ids-conference-2026.pages.dev/), [Brad Frost, agentic design systems](https://bradfrost.com/blog/link/agentic-design-systems-in-2026-with-brad-frost/)). Config 2026 launched Figma's "Check designs" to count design-system inconsistencies, so even Figma is moving into verification ([ZURB on Config](https://radar.zurb.com/article/config-2026-put-a-number-on-your-design-system-debt-it-didnt-hand-you-the-budget)).
- **Job postings** now combine design systems, agents and MCP. Assembled: "shaping how AI coding agents build UI" ([Built In](https://builtin.com/job/design-engineer-design-systems/8279237), listing closed). LiveKit: a design-systems design engineer to make the system "AI-native". One North/TEKsystems: Principal Design Engineer (AI & Design Systems) wiring MCP into design-to-code ([designproject.io](https://designproject.io/jobs/principal-design-engineer-ai-and-design-systems-at-teksystems-4slf3z)). R/GA: Lead Design Engineer using Figma MCP ([listing](https://www.builtinaustin.com/job/lead-design-engineer/11684177)). Ambrook: Design Systems Engineer who treats "coding agents as part of how you work" ([listing](https://jobs.thrivecap.com/companies/ambrook-2/jobs/88469802-design-systems-engineer)).
- **Budget owner:** the design-system lead holds the problem but usually not the budget. Signature comes from the Director or VP of Design or Engineering, or the platform/DevEx budget. Expect a sales cycle of 3 to 9 months (**unverified**, typical for enterprise devtools). Procurement requires SOC 2 Type II, SSO/SAML/SCIM, a DPA, often self-hosting or VPC deployment, and security questionnaires. Lovable's enterprise page shows the bar: SOC 2 Type II, ISO 27001, SSO, audit logs ([link](https://lovable.dev/en/enterprise-landing)).
- **Already paying for:** Figma Organization/Enterprise seats, zeroheight/Supernova/Knapsack, Chromatic, axe DevTools.
- **Important caveat:** they have their *own* components. They won't adopt your animated kit, but they may buy **verify plus an MCP/registry layer over their existing system**. Most tools assume Tailwind/shadcn, and custom systems get poor support ([search summary of practitioner posts, unverified](https://www.uxpin.com/studio/blog/ai-generated-ui-design-system-consistency/)).
- **Willingness to pay (my judgment):** $15k to $60k/year, but only with SOC 2 and SSO.

### (c) Digital agencies and dev shops (multi-brand)
- **Pain:** each client is a separate brand. Agents speed up builds but drift stylistically ([dev.to, tokens as guardrails](https://dev.to/davekurian/design-tokens-as-ai-guardrails-keeping-ai-generated-screens-on-brand-59n9)). Multi-brand token architecture is mature practice (core, then brand theme, then campaign theme) ([Brad Frost, themeable design systems](https://bradfrost.com/blog/post/the-many-faces-of-themeable-design-systems/), [Infinum, four brands from one system](https://infinum.com/blog/multibrand-design-system-tokens/), [Clearleft](https://clearleft.com/thinking/designing-with-tokens-for-a-flexible-multi-brand-design-system)). Clients increasingly need accessibility compliance (EAA, ADA). Agencies carry that liability at handoff.
- **Evidence gap:** I found **no direct agency complaint threads** about agents and brands. The pain is inferred from multi-brand practice plus generic agent-drift posts. **Validate with 10 interviews before committing.**
- **Budget owner:** agency owner, MD or technical director. Card or invoice, decided within days to weeks. They can pass the cost through to clients per project.
- **Already paying for:** one-time kits (Untitled UI React PRO Studio $999 for 8 users, shadcnblocks $149 to $399), Figma, Webflow/Vercel, Cursor/Claude seats.
- **Trigger:** a new client onboarding, a rebrand project, a client's accessibility audit or VPAT request, adoption of Claude Code across the studio.
- **Willingness to pay (my judgment):** $300 to $1,000/month if priced per brand and billable to clients.

### (d) AI app-builder platforms (Lovable, Bolt, v0, Replit, Base44)
- **Evidence:** platforms have built design-system features themselves. Lovable design systems are on paid plans, and npm-package wrapping is Enterprise only. They flag raw colors and drift ([docs](https://docs.lovable.dev/features/design-systems), [brand-control blog](https://lovable.dev/blog/how-to-maintain-brand-control-when-build-with-lovable)). v0 accepts custom shadcn registries ([docs](https://v0.app/docs/design-systems)). An enterprise user complained when v0 replaced manual design-system selection with automatic inference in March 2026 (**unverified**, community post). AudioEye's study included Lovable among the tools whose sites all failed WCAG A ([VentureBeat](https://venturebeat.com/ai/we-asked-five-ai-tools-to-build-accessible-websites-all-15-sites-failed)).
- **Budget owner:** head of product or partnerships. Deals are bespoke licensing or revenue-share. Long, founder-to-founder, and lopsided: they can clone an MIT kit.
- **Willingness to pay:** low for components (MIT means free). Possibly real for **verify as an API** (accessibility and quality gate per generation), priced per run. **Treat as a year-2 channel, not the first customer.**

### (e) Regulated industries (finance, health, government)
- **Pain and drivers:** the DOJ ADA Title II web rule deadlines were pushed a year by an interim final rule on 2026-04-20. They are now April 2027 for large entities and April 2028 for smaller ones, but the duty continues and the extension is being litigated by the NFB ([Duane Morris](https://www.duanemorris.com/alerts/doj_extends_ada_title_ii_digital_accessibility_deadlines_one_year_0426.html), [Federal Register](https://www.govinfo.gov/content/pkg/FR-2026-04-20/html/2026-07663.htm), [Deque on the NFB suit](https://www.deque.com/?p=59179)). The EU European Accessibility Act has applied since 28 June 2025 (from general knowledge; enforcement detail not researched here, **unverified**). Deque's July 2026 report: 72% of engineering leaders say AI-assisted development has increased risk ([Deque](https://www.deque.com/blog/new-report-shows-volume-of-ai-generated-code-is-significantly-increasing-accessibility-debt-risk/)). WebAIM's 2026 scan reportedly showed the first decline in six years, partly attributed to AI coding (**unverified**, secondhand).
- **Budget owner:** CISO or compliance and accessibility office, plus the VP of Engineering. Long cycles. They need audit evidence (reports and logs per release), not just a lint pass. Procurement is the heaviest of all segments (SOC 2, often FedRAMP or state equivalents for government, data residency).
- **Positioning caution:** automated checks catch only part of WCAG. Nearly half of AudioEye's issues surfaced only at runtime (focus, dialogs, form announcements). Never claim "compliant". Sell "evidence and regression prevention."
- **Willingness to pay:** high, but out of reach for a solo founder until SOC 2 exists. Reach them through agencies that serve them.

---

## 2. Budget, triggers, procurement (cross-segment)

| | Startups | Enterprise DS | Agencies | Builder platforms | Regulated |
|---|---|---|---|---|---|
| Signer | CTO or founder | Director/VP Eng or Design, platform budget | Owner or MD | Head of product or partnerships | VP Eng plus compliance |
| Cycle (estimate, unverified) | Days | 3 to 9 months | 1 to 4 weeks | 3 to 12 months | 6 to 12+ months |
| Hurdles | None (card) | SOC 2, SSO/SCIM, DPA, security review, often self-host | Client contract terms, IP and licence for client use | Custom licensing, exclusivity, SLA | SOC 2, VPAT/ACR, audit logs, data residency |
| Trigger | Launch, rebrand, first enterprise deal | Agent rollout org-wide, drift incidents, audit | New client, a11y request, studio-wide agent adoption | Quality complaints, enterprise tier push | Deadlines, lawsuits, audit findings |

---

## 3. Pricing benchmarks

| Product | Price (as read) | Unit | Source / status |
|---|---|---|---|
| Figma | Full seat $16 (Pro) / $55 (Org) / $90 (Ent); Dev seat $12 / $25 / $35; Collab $3 / $5 / $5 per month | Seat by role | [figma.com/pricing](https://www.figma.com/pricing/) official |
| Figma MCP server | Included with Dev or Full seat; 200 calls/day (Pro/Org), up to 600/day Enterprise | Seat plus rate limit | [Figma docs](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/) |
| zeroheight | Free (1 editor, MCP 500 calls/month); Starter $49/editor/month yearly ($59 monthly), up to 5 editors; Enterprise custom with "Fast Search" MCP and API | Editor seat plus MCP call caps | [zeroheight.com/pricing](https://www.zeroheight.com/pricing) official |
| Supernova | Free; Pro about $20 to $35/seat/month; Enterprise custom with SSO | Seat | [TrustRadius](https://www.trustradius.com/products/supernova/pricing), **unverified** (aggregators disagree) |
| Knapsack | Sales only ("Request pricing"); has an MCP server; raised $10M in Oct 2025 | Enterprise contract | [knapsack.cloud/pricing](https://knapsack.cloud/pricing), [TechCrunch](https://techcrunch.com/2025/10/09/knapsack-picks-up-10m-to-help-bridge-the-gap-between-design-and-engineering-teams) |
| Chromatic | Free 5k snapshots; Starter $179/month (35k); Pro $399/month (85k); Enterprise custom; overage $0.008/snapshot (Starter) | Usage (snapshots) | [chromatic.com/pricing](https://chromatic.com/pricing) official |
| Storybook (+ Storybook MCP) | OSS, free; MCP hosted via Chromatic | Free / bundled | [Chromatic](https://chromatic.com/pricing); MCP details **unverified** |
| Builder.io (Fusion) | Free (60 credits); Pro $24/user/month (500 credits, up to 3 design systems); Team $40/user/month (3 design systems); Enterprise custom ("Design System Intelligence"); extra credits $25 per 500 | Seat plus credits plus **number of design systems** | [builder.io/pricing](https://www.builder.io/pricing) official |
| v0 | Plus (formerly Team) $30/user/month incl. $30 credits; Business $100/user/month; Enterprise custom | Seat plus credits | [usagepricing.com](https://usagepricing.com/blueprint/v0), [Vercel blog](https://vercel.com/blog/v0-plans-for-teams); July 2026 rename **unverified** on v0's own page |
| Cursor Teams | Standard $32 annual / $40 monthly; Premium $96 / $120 per seat (June 2026) | Seat plus usage | [Cursor blog](https://cursor.com/blog/teams-pricing-june-2026); docs show a different newer seat scheme, so check live |
| Claude Team (incl. Claude Code) | Standard $20 annual / $25 monthly; Premium $100 / $125 per seat | Seat | [claude.com](https://claude.com/blog/claude-team-updates) |
| Tailwind Plus | Was a one-time lifetime licence (e.g. Catalyst $149); **closed to new customers** after the Shopify deal (Sept 2026) | One-time | [Tailwind blog](https://tailwindcss.com/blog/tailwind-is-joining-shopify), [BetaKit](https://betakit.com/tailwind-finds-stable-long-term-home-with-shopify-acquisition/) |
| Untitled UI React | PRO Solo $349; Studio $999 (8 users); Business $2,499 (20 users); Enterprise $8,999 (unlimited users, private repo, SSO/SCIM, audit log) | One-time, team-size bands | [untitledui.com/pricing](https://www.untitledui.com/pricing) official |
| shadcnblocks | Pro $149; Premium $299; Elite $399 lifetime; Team price not shown | One-time | [shadcnblocks.com/pricing](https://www.shadcnblocks.com/pricing) official |
| Aceternity UI Pro | All-Access from $169 one-time; templates $79 | One-time | [ui.aceternity.com/pro](https://ui.aceternity.com/pro) official |
| Origin UI / coss | No pricing found (free/OSS as far as known) | n/a | **unverified** |
| MUI X | Moved to application-based licensing in April 2026; Vendr lists Pro about $180 and Premium about $588 per developer per year (may predate the change) | Developer seat, now per application | [MUI blog](https://mui.com/blog/2026-MUI-X-price-changes/); figures **unverified** |
| 21st.dev (Magic MCP) | Free (100 credits); Builder $6/month yearly (unlimited MCP component retrieval); Builder + AI $15 to $60/month | Individual subscription plus AI credits | [21st.dev/pricing](https://21st.dev/pricing) |
| Deque axe DevTools | Extension and axe-core free; Pro about $40 to $45/user/month; Enterprise quote | Seat | [TrustRadius](https://www.trustradius.com/products/deque-systems-axe-devtools/pricing), **unverified** |
| Stark | From about $16.50/user/month annual, up to about $1,750/month | Seat, then org tiers | [Toolradar](https://toolradar.com/tools/stark/pricing), **unverified** |
| CodeRabbit | Free; Pro about $24/user/month | Seat (developers who open PRs) | [Toolradar guide](https://toolradar.com/guides/ai-code-review-pricing-compared), **unverified** |
| Graphite | Hobby free; Starter $20; Team $40/user/month | Seat | [graphite.com/pricing](https://graphite.com/pricing), snippet-level |
| Lovable design systems | Included in paid plans; npm-package design systems Enterprise only | Plan feature | [Lovable docs](https://docs.lovable.dev/features/design-systems) |
| MCP-server pricing generally | Mostly bundled into seats with call caps (Figma, zeroheight) or credits (21st.dev, Builder). No standalone per-call MCP market found | Bundled | as above |

**What the table shows**
1. Component kits use **one-time, team-size bands** ($149 to $8,999). That model is fragile when docs traffic falls (Tailwind).
2. Design-system platforms charge per seat, but are adding **MCP call caps** and **number of design systems** as plan limits (zeroheight, Builder).
3. Quality/CI tools charge **by usage** (Chromatic snapshots) or by the seats of developers who open PRs (CodeRabbit, Graphite).
4. A team already spends about $40 to $125 per developer per month on agents. A $10 to $30 per developer-equivalent add-on that makes that spend produce shippable UI is easy to justify.

---

## 4. Business models for open-source dev tools

| Model | Examples | Lesson for this product |
|---|---|---|
| OSS framework plus paid one-time kit sold via docs | Tailwind / Tailwind Plus | Docs traffic down about 40% and revenue down about 80% by Jan 2026. Layoffs, then acquisition by Shopify and Plus closed to new buyers ([Simon Willison](https://simonwillison.net/2026/jan/7/adam-wathan/), [The Decoder](https://the-decoder.com/tailwinds-shattered-business-model-is-a-grim-warning-for-every-business-relying-on-site-visits-in-the-ai-era/)). **Don't rely on humans browsing docs, and don't rely on one-time revenue.** |
| OSS library plus paid commercial components (open core) | MUI X, Mantine (free) | Works when paid parts are hard to build (data grids). MUI moved to per-application licensing in 2026. Animated marketing components are easy for an AI to imitate, so **the paid part must be a service (hosting, verify, evidence), not code.** |
| OSS tool plus hosted cloud (usage) | Storybook to Chromatic; Sentry; PostHog; Supabase | The best analogue. The free OSS tool creates habit; the paid cloud runs the expensive or collaborative part (snapshots, history, PR checks). **Map it directly: OSS components and local `verify` CLI are free; hosted registry, CI verify, history and reports are paid.** |
| Framework plus platform | Next.js to Vercel | Needs scale and capital. Not available to a solo founder. |
| Licensing to platforms | Kits embedded in builders | Builders already add their own design-system features (Lovable, v0). An MIT licence removes leverage. Only verify-as-API is licensable. |
| Services-led | Agencies, design-system consultancies | Fastest cash. A "we set up your agent-ready design system in 2 weeks" offer is a credible bridge that funds the product and finds the patterns. |

**PostHog lesson:** the first 10 users were the hardest. Hacker News front pages validated the OSS bet, and they then pursued **five reference customers paying full price** despite 100+ users ([PostHog newsletter](https://newsletter.posthog.com/p/how-we-got-our-first-1000-users)). **Supabase:** product-led signals turned into product-led sales later ([First Round](https://review.firstround.com/how-supabase-became-the-essential-infrastructure-for-the-ai-era-paul-copplestone-co-founder-ceo/)).

---

## 5. Go-to-market

### Distribution where agents (not humans) discover tools
- **shadcn registry:** namespaced registries, token-authenticated private registries, private GitHub registries (Aug 2026), and an MCP server for any registry built into CLI 3 ([auth docs](https://ui.shadcn.com/docs/registry/authentication), [private GitHub changelog](https://ui.shadcn.com/docs/changelog/2026-08-private-github-registries), [CLI 3 + MCP](https://ui.shadcn.com/docs/changelog/2025-08-cli-3-mcp)). **The paid product can be a private authenticated shadcn registry, with zero new tooling for customers.**
- **v0:** custom registries feed v0 ([docs](https://v0.app/docs/design-systems)). "Open in v0" on each component is free top-of-funnel.
- **Cursor Marketplace:** plugins bundle MCP, skills, rules and hooks. Launched Feb 2026, with a public publish page and private team marketplaces ([Cursor blog](https://cursor.com/blog/marketplace), [new plugins](https://cursor.com/blog/new-plugins)). **Ship one plugin that bundles the MCP, a design skill and a verify hook.**
- **Claude Code plugins/skills, MCP registries:** not researched in depth (**unverified** specifics). Publish the same bundle there.
- **21st.dev** shows demand for agent-retrievable components at $6/month, which proves the channel and the low price ceiling for *generic* components.

### Content when humans read docs less
- Publish **benchmarks, not tutorials**: "We asked Claude Code, Cursor and Codex to build the same screen with and without our registry; here are the verify scores." That mirrors the AudioEye study format that got VentureBeat coverage. Make it rerunnable and public.
- Keep `llms.txt` and agent-readable docs, but put the conversion point in the CLI/MCP (`verify` prints "connect your brand → hosted report"), not on a docs page.
- Speak where the buyers are: Into Design Systems (online, 1,000+ attendees), the Design Systems Collective, ZURB Radar. They actively cover "who checks the agent?"

---

## FINAL 1. Persona table

| Segment | Core pain | Budget owner | Buying trigger | WTP (my judgment) | Evidence |
|---|---|---|---|---|---|
| (c) Agencies/dev shops | Many brands, agent drift, accessibility liability at handoff | Owner or MD | New client, a11y request, studio-wide agent rollout | $300 to $1,000/month, billable to clients | [Brad Frost](https://bradfrost.com/blog/post/the-many-faces-of-themeable-design-systems/), [Infinum](https://infinum.com/blog/multibrand-design-system-tokens/), [dev.to tokens](https://dev.to/davekurian/design-tokens-as-ai-guardrails-keeping-ai-generated-screens-on-brand-59n9). Direct complaints **not found; validate** |
| (a) Startups with agents | Generic "slop" look, reinvented components, no reviewer | CTO or founder | Launch, rebrand, first enterprise deal | $50 to $300/month | [Superdesign](https://superdesign.dev/blog/ai-design-system-drift), [DS Collective](https://www.designsystemscollective.com/i-gave-my-agent-claude-md-and-design-md-it-ignored-my-entire-component-library-c6d7e9be34d4), [uislop](https://dev.to/alexander_mia_9/i-got-sick-of-my-claude-code-ui-slop-so-i-crystallized-it-into-a-go-cli-2hni) |
| (b) Enterprise DS teams | Agents don't follow the system, and nobody checks | Director/VP, platform budget | Org-wide agent rollout, drift incidents | $15k to $60k/year (needs SOC 2 and SSO) | [ZURB](https://radar.zurb.com/article/your-agent-isnt-listening-and-nobodys-checking), [O'Reilly](https://www.oreilly.com/radar/the-design-system-as-the-control-plane-for-ai-generated-ui/), [IDS 2026](https://ids-conference-2026.pages.dev/), job posts ([Assembled](https://builtin.com/job/design-engineer-design-systems/8279237), [One North](https://designproject.io/jobs/principal-design-engineer-ai-and-design-systems-at-teksystems-4slf3z)) |
| (d) App-builder platforms | Generated apps look the same and fail accessibility | Head of product or partnerships | Enterprise tier push, quality complaints | Low for kits; per-run for verify API | [Lovable docs](https://docs.lovable.dev/features/design-systems), [v0 docs](https://v0.app/docs/design-systems), [AudioEye/VB](https://venturebeat.com/ai/we-asked-five-ai-tools-to-build-accessible-websites-all-15-sites-failed) |
| (e) Regulated | Legal exposure, AI raises the accessibility debt | VP Eng plus compliance | ADA Title II (2027/28), EAA, lawsuits, audits | High, but gated by SOC 2/VPAT | [Deque report](https://www.deque.com/blog/new-report-shows-volume-of-ai-generated-code-is-significantly-increasing-accessibility-debt-risk/), [Duane Morris](https://www.duanemorris.com/alerts/doj_extends_ada_title_ii_digital_accessibility_deadlines_one_year_0426.html) |

## FINAL 2. Pricing benchmark table (condensed)

| Product | Entry paid | Unit |
|---|---|---|
| Figma Dev seat | $12 to $35/month | seat |
| zeroheight | $49/editor/month (MCP 500 calls/month) | seat plus call cap |
| Supernova | about $20 to $35/seat (unverified) | seat |
| Knapsack | sales-led | enterprise contract |
| Chromatic | $179/month for 35k snapshots | usage |
| Builder.io Fusion | $24 to $40/user/month, 3 design systems | seat plus credits plus design systems |
| v0 | $30 / $100 per user/month | seat plus credits |
| Cursor Teams | $40 / $120 per seat/month (monthly) | seat plus usage |
| Claude Team | $25 / $125 per seat/month (monthly) | seat |
| Untitled UI React | $349 to $8,999 one-time | team-size band |
| shadcnblocks | $149 to $399 one-time | individual |
| Aceternity Pro | from $169 one-time | individual |
| 21st.dev | $6 to $60/month | individual plus credits |
| axe DevTools Pro | about $40 to $45/user/month (unverified) | seat |
| Stark | from about $16.50/user/month (unverified) | seat |
| CodeRabbit | about $24/user/month (unverified) | seat |
| Graphite | $20 / $40 per user/month | seat |

## FINAL 3. Recommended pricing: 3 tiers (plus free OSS)

**Unit: a workspace priced by brand themes, with verify runs included.** Overage is billed per run, and developer seats are unlimited.

Why this unit: agents, not people, are the consumers, so seats fit poorly. Brands map directly to agency value and to the existing "design systems per plan" limit in Builder.io. Runs map to the Chromatic snapshot model and keep costs tied to value. Unlimited seats removes friction with teams already paying $40 to $125 per seat for agents.

| Tier | Price (suggested) | For | Includes |
|---|---|---|---|
| **Open (free, MIT)** | $0 | Everyone; distribution | All components, public registry plus MCP, local `verify` CLI (token-lint plus axe-core rules) |
| **Team** | **$149/month** ($1,490/year) | Startups, single brand | 1 brand theme from their tokens, private authenticated registry plus hosted MCP, verify in CI as a GitHub check (e.g. 2,000 runs/month), PR reports, Cursor/Claude plugin |
| **Studio** | **$499/month** ($4,990/year), plus **$49/month per extra brand** beyond 5 | Agencies, multi-brand | 5 brand themes, client-handoff accessibility evidence report (PDF/HTML per release), 10,000 runs/month, client-scoped registry tokens, priority support |
| **Enterprise** | **from $18k/year** | DS teams, regulated | Bring-your-own components (verify plus MCP over *their* system), SSO/SCIM, audit log, self-host/VPC option, custom rules, SLA. SOC 2 report when available; sell as design partner until then |

Notes:
- Overage about $0.01 to $0.02 per verify run (in line with Chromatic's $0.008/snapshot, run cost depends on rendering). **Validate against real compute cost.**
- Offer a **"Founding Studio" annual price of $2,990/year** to the first 10 agencies in exchange for a logo, a case study and monthly feedback calls (PostHog's "reference customers").
- **Avoid a one-time "Pro kit" as the core revenue** (Tailwind lesson). If you need early cash, sell one-time **setup services** instead: "agent-ready design system in 10 days", $3k to $8k. That finds patterns and seeds Studio subscriptions.

## FINAL 4. GTM playbook: first 10 paying customers

1. **Week 0 to 2, validate agencies.** Run 15 calls with shadcn/Next agency owners (sources: shadcn showcase sites, Vercel partner directory, Webflow/Framer-to-code studios, Into Design Systems community, X). Ask: how many brands, which agents, who checks the output, how often clients ask about accessibility. Kill or confirm segment (c).
2. **Ship the free wedge.** `npx yourkit verify` runs locally on any repo (shadcn or not). It scores on-system usage, accessibility and "slop" signals and prints a shareable report link. That makes the free tool the lead generator.
3. **Publish one benchmark.** Same brief, three agents, with and without the registry/MCP, all scored by `verify`. Make it rerunnable, post it on HN and X, and pitch it to ZURB Radar, the Design Systems Collective and Smashing. This is the "AudioEye study" play for distribution.
4. **Ship to agent ecosystems on day one:** a shadcn namespace registry, "Open in v0" buttons, a Cursor Marketplace plugin (MCP plus skill plus verify hook), a Claude Code plugin/skill, and listings in MCP registries.
5. **Do the work for design partners.** Offer 10 agencies a free setup: import their client's tokens, create the brand theme, and wire verify into their CI. Convert to Founding Studio pricing after 30 days of PR checks with visible catches.
6. **Use accessibility deadlines as the agency upsell.** "Hand clients a per-release accessibility evidence report" (careful wording: evidence, not compliance). That lets agencies resell it.
7. **Founder-led, inbound-first.** Every free `verify` report links to "connect your brand". Watch for repos that run verify repeatedly and reach out personally (Supabase's PLG-to-sales signal, at tiny scale).
8. **Defer enterprise and platforms.** Collect interest through a design-partner waitlist. Start the SOC 2 path only after about $10k MRR.

## FINAL 5. Ten most useful quotes

1. "Nothing broke. Everything is a little off." (ZURB Radar, [Your Agent Isn't Listening](https://radar.zurb.com/article/your-agent-isnt-listening-and-nobodys-checking))
2. "Writing the rules is not the same as following them" (ZURB Radar, [same article](https://radar.zurb.com/article/your-agent-isnt-listening-and-nobodys-checking))
3. "Traffic to our docs is down about 40% from early 2023" (Adam Wathan, via [Simon Willison](https://simonwillison.net/2026/jan/7/adam-wathan/))
4. AudioEye: all 15 AI-built sites from 5 tools failed WCAG Level A, averaging 55 issues per page (paraphrase; [VentureBeat](https://venturebeat.com/ai/we-asked-five-ai-tools-to-build-accessible-websites-all-15-sites-failed))
5. 88% of engineering leaders trust their AI code's accessibility, yet 64% cite it as a top rework driver (paraphrase; [Deque](https://www.deque.com/blog/new-report-shows-volume-of-ai-generated-code-is-significantly-increasing-accessibility-debt-risk/))
6. Agents generate UI without real access to your components and tokens, so they "approximate" (paraphrase; [Superdesign](https://superdesign.dev/blog/ai-design-system-drift))
7. "The AI should only be able to place components that exist in your library." (vendor post, quoted in search results; [UXPin](https://www.uxpin.com/studio/blog/ai-design-tools-ignore-design-system/), wording **unverified**)
8. "I gave my agent CLAUDE.md and DESIGN.md; it ignored my entire component library" (post title, paraphrased; [Design Systems Collective](https://www.designsystemscollective.com/i-gave-my-agent-claude-md-and-design-md-it-ignored-my-entire-component-library-c6d7e9be34d4))
9. Design systems "must serve AI agents as first-class consumers… MCP servers are the new interface" (paraphrase of the recap; [IDS 2026](https://ids-conference-2026.pages.dev/))
10. Assembled's design-systems posting asks the hire to shape "how AI coding agents build UI" (paraphrase; [Built In](https://builtin.com/job/design-engineer-design-systems/8279237))

Note: quotes 1 and 3 were checked on the page. The others come from search summaries and are paraphrased; check the wording before publishing.

## Open questions / unverified
- Direct agency complaints about agents and brand drift were not found. Interviews are needed.
- Supernova, axe, Stark and CodeRabbit prices come from aggregators.
- Claude Code plugin marketplace and MCP registry distribution mechanics were not researched in depth.
- EAA enforcement specifics and Bolt/Replit/Base44 design-system features were not researched.
- Enterprise sales-cycle lengths are typical estimates, not sourced.
