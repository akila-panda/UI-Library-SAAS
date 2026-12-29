# Business model: "The design system your AI agents follow"

Written 2026-12-09 from six research reports in [`research-business/`](research-business/):
- [competitors](research-business/competitors.md): about 50 players
- [market](research-business/market.md)
- [customers, pricing and go-to-market](research-business/customers-pricing-gtm.md)
- [tech and standards](research-business/tech-standards.md)
- [Tailwind and startups](research-business/tailwind-and-startups.md)
- [future signals](research-business/future-signals.md)

Figures marked *(unverified)* in those reports are still unverified here. Sizing figures are assumptions, not sourced data.

---

## 1. One line

**We make AI coding agents build UI that is on-brand, accessible and production-grade, and we prove it on every pull request.**

The open-source component library is how agents find us. Businesses pay for three things: their brand applied to it, served to their agents, and verified.

## 2. The thesis in five facts

1. **Agents write the UI now.**
   - Enterprise spend on AI coding was about $34B in 2026, and Claude Code and Codex hold about 70% of it ([Menlo Ventures](https://menlovc.com/perspective/2025-the-state-of-generative-ai-in-the-enterprise/)).
   - About 90% of professional developers use coding agents weekly (JetBrains 2026).
2. **People don't trust what agents produce, and mostly don't check it.**
   - 96% of developers don't fully trust AI code, but only 48% always check it ([Sonar](https://www.sonarsource.com/company/press-releases/sonar-data-reveals-critical-verification-gap-in-ai-coding/)).
   - 59% of design-system teams see UI that bypasses their system, and only 17% have docs ready for AI ([zeroheight survey](https://www.zeroheight.com/)).
   - About a quarter of generated UI drifts from the design system even when the agent was given it ([21st.dev benchmark](https://21st.dev/benchmarks/design-system)).
3. **Giving agents design-system context is already commodity; checking their output is not.**
   - 18 of 21 open-source design systems have an MCP server, and nearly all of them only look things up.
   - Figma, Storybook, shadcn, zeroheight, Knapsack and v0 all give agents context. Almost nobody checks what the agent produced.
4. **Accessibility is now a legal risk and an agent-usability issue.**
   - 95.9% of home pages fail WCAG ([WebAIM Million 2026](https://webaim.org/projects/million/)), and US federal web-accessibility lawsuits rose 27% to 3,117 in 2025.
   - Browser agents read and operate pages through the accessibility tree, so **an accessible component is an agent-operable component.**
5. **The old component business is dead.**
   - Tailwind Labs' revenue fell about 80% as docs traffic dropped about 40%.
   - It laid off 3 of 4 engineers, launched a paid set of agent skills (ui.sh), then joined Shopify in September 2026 and closed new sign-ups ([Tailwind blog](https://tailwindcss.com/blog/tailwind-is-joining-shopify)).
   - Selling templates to people browsing docs no longer works.

**Conclusion:** the money is in **trust**, not components: a guarantee that what agents ship matches the brand, works for everyone and can be audited.

## 3. Problem → solution

| The customer's problem | What we sell |
|---|---|
| Agents ignore or drift from the brand: raw colours, one-off components, wrong spacing | **Brand Kit:** the customer's tokens compiled into a themed, private copy of our library, served to their agents |
| Nobody can tell whether a PR's UI is accessible or on-brand | **Verify:** a CLI and GitHub check that scores every PR for tokens, components, accessibility, motion, reduced motion and states, and blocks merges below a threshold |
| Compliance needs evidence | **Evidence reports:** a signed record per PR and accessibility reports per release (EAA, ADA, DOJ Title II) |
| Each agent tool is set up differently | **One install for every agent:** MCP server, Claude Code plugin, Cursor plugin, Agent Skill, AGENTS.md and llms.txt |
| Agents rendering UI inside chat or apps need approved components | **Catalogs** for A2UI, json-render and MCP Apps: the same branded components, usable at runtime |

## 4. Product (layers)

```
Free (MIT): component library + contracts + public MCP + free `verify` CLI
     │
     ├─ Brand Kit            customer tokens (DTCG / Figma / Tokens Studio) → contrast-safe OKLCH theme → private registry
     ├─ Agent delivery       remote MCP (OAuth, API keys), plugins, skills, AGENTS.md, llms.txt
     ├─ Verify               rules-as-code: tokens, components, axe accessibility, reduced motion, forced colours, states → score + PR check
     ├─ Evidence             signed record per PR, accessibility reports, audit history
     └─ Runtime catalogs     A2UI / json-render / MCP Apps kits (bet for 2027)
```

**Reference architecture** (details in tech-standards.md):
- DTCG tokens go through a theme compiler that produces Tailwind v4 `@theme` with contrast checks.
- Each customer gets a private shadcn registry plus a component manifest.
- A stateless remote MCP runs on Cloudflare Workers, with bought-in OAuth and an API-key fallback.
- `verify` runs as a local CLI and a GitHub Action: TypeScript and code-structure checks, lint, Playwright with axe, and reduced-motion and forced-colours checks.
- Estimated effort: **about 10–14 weeks for one developer** to reach a credible v1.

**Honesty rule:** automation finds only about 57% of accessibility issues. Never claim "fully accessible". Each report lists what was checked and what still needs a human. That honesty is part of the product.

## 5. Customers

| Order | Segment | Why | Who signs | Cycle |
|---|---|---|---|---|
| **1st** | **Agencies and dev shops** building for many brands | One owner signs; per-brand pricing fits how they work; accessibility evidence is a client deliverable | Agency owner | Weeks |
| 2nd | Startups and scale-ups using Claude Code or Cursor | Fast adoption, a card payment, product-led | Head of frontend or CTO | Days to weeks |
| 3rd | AI app builders (Lovable, Bolt, v0-style) | One licence deal reaches many users; they already sponsor and partner (for example, they sponsored Tailwind) | Partnerships | Months |
| Later | Enterprise design-system teams and regulated industries | Strongest pain and budget, but need SOC 2 and SSO, and Figma, Knapsack and Supernova already sell to them | Design-system lead, VP Eng | 3–9 months |

**Not yet validated:** there's no public evidence of agencies complaining about this. Before building past the MVP, **interview about 15 agency owners.**

## 6. Competition and white space

**Main threats:**
1. Figma: its MCP, Code Connect, Specs and guidelines already reach the buyer, and it could add checking.
2. Rams.ai and 21st.dev's Design Bug Bot: they already check PRs against a team's tokens. Rams has a 0–100 score, can block merges, and costs about $33/month *(third-party price)*.
3. v0 and Lovable check design-system use inside their own builders.
4. Free basics: shadcn MCP, Storybook MCP, Google DESIGN.md, Brandrail and Deque's accessibility MCP.
5. Funded platforms: Knapsack (about $20.8M raised, $10M Series A per [TechCrunch](https://techcrunch.com/2025/10/09/knapsack-picks-up-10m-to-help-bridge-the-gap-between-design-and-engineering-teams)), Supernova and Builder.io.

**White space nobody covers well:**
- **One check that works with every agent and builder.** It would cover brand and tokens, accessibility, motion and reduced motion, and every component state, and state plainly what it did and didn't check.
- **Serving the customer's own themed components, not just rules,** to small and mid-size teams and agencies.
- **A public benchmark of design-system adherence plus accessibility.** None exists.
- **Testing that real browser agents can operate the components:** an agent-operability badge.

**Our edge (the moat):**
1. Components *built to be checked*: machine-readable contracts, accessibility and reduced motion built in, tokens only.
2. The `verify` rules, plus tuning data from real PRs, which compounds over time.
3. The public benchmark, which makes us the reference point.
4. Palettes that pass contrast by construction.
5. Org-wide installs through Claude Code and Cursor team marketplaces, so switching away costs effort.

**What will be commodity:** MCP that fetches docs, private registry hosting, token conversion, basic axe scans and AGENTS.md generation. Use them; don't sell them.

## 7. Pricing

Charge per workspace by number of brands. Seats and `verify` runs are unlimited within a fair-use limit, with an overage per run. Never sell one-time kits as the core product: that's what sank Tailwind.

| Tier | Price | Includes |
|---|---|---|
| **Open** | Free (MIT) | Library, public MCP, `verify` CLI with a local report |
| **Team** | $149/month | 1 brand: Brand Kit, private registry and MCP, Verify GitHub check, PR scores |
| **Studio** | $499/month | 5 brands (+$49 per extra brand), accessibility evidence reports, client-ready exports |
| **Enterprise** | From $18k/year | SSO, SOC 2 pack, self-hosting option, audit log, custom rules, SLA |
| Platform licence | Custom | A branded catalog for AI builders (rev-share or flat fee) |

**Launch offer:** free setup for 10 agencies, then a founding annual price of about 40% off for 12 months.

## 8. Go-to-market

1. **`npx verify` free CLI:** run it on any repo for a score and report, with a link to the paid fix. This is the main acquisition loop.
2. **Public benchmark:** three agents (Claude Code, Cursor, Codex) with and without our registry, rerunnable and published quarterly. It's both content and proof.
3. **Be where agents look:**
   - The shadcn registry directory and an "Open in v0" button.
   - A Claude Code plugin and the Cursor Marketplace.
   - MCP directories: Smithery, Glama, PulseMCP and the official registry.
   - An Agent Skill.
4. **Founder-led agency sales:** 15 interviews, then 10 free setups, then paid conversions.
5. **Content that agents and people both read:** short docs, llms.txt, honest benchmark posts, and accessibility-law explainers aimed at agencies.
6. **Partnerships:** CopilotKit and A2UI catalogs, Lovable and Bolt kits, and a Vercel or Shopify relationship.

Measure **agent pull** (MCP installs, registry fetches, verify runs) instead of docs traffic.

## 9. Market size (assumptions, base case)

- **TAM:** about $660M a year (2,000 enterprises at $60k, 30k mid-market at $12k, 150k small teams at $1.2k).
- **SAM:** about $112M (React and Tailwind/shadcn shops using agents, about 17%).
- **SOM, 3–5 years:** about $3.4M ARR. Range: $0.44M conservative to $20M optimistic.

For a solo-founded, capital-light company, $1–3M ARR is a great outcome. That's a lifestyle-plus business, or an attractive acquisition target.

**Milestones:**

| When | Target |
|---|---|
| Month 3 after MVP | 10 design partners |
| Month 6 | 15 paying (~$4k MRR) |
| Month 12 | 60 paying (~$15k MRR) |
| Month 24 | ~$60k MRR |

## 10. Roadmap

| Phase | When | Deliverable |
|---|---|---|
| **0. Finish the core library** | Now → ~Q1 2027 | The "Before the model change" list in REVAMP.md: Forms, Overlays, Navigation, Data, tests. Add "use when / don't use when" notes to each `meta.json`. |
| **1. Agent-ready** | ~4 weeks | Contracts generated from code, llms.txt, AGENTS.md, public MCP v1 (search, get contract, install), Claude Code plugin |
| **2. Verify MVP** | ~4–6 weeks | `npx verify`: token and component rules, axe through Playwright, reduced-motion and forced-colours checks, score report; GitHub Action |
| **3. Brand Kit** | ~3–4 weeks | DTCG/Figma token import, OKLCH theme compiler with contrast guarantees, per-customer private registry and remote MCP with keys |
| **4. Design partners** | Parallel with 2–3 | 15 agency interviews, 10 free setups, first paid conversions, Stripe billing |
| **5. Benchmark and evidence** | +4 weeks | Public benchmark, signed PR records, accessibility evidence reports |
| **6. Runtime bets** | 2027 | A2UI and json-render catalogs, an MCP Apps kit, an agent-operability badge |
| **7. Enterprise** | Once demand pulls | SSO, SOC 2, self-hosting, policy-as-code |

## 11. Bets to be early (2027–2028)

1. **Approved-components-only UI:** Google's A2UI 1.0 ([Google blog](https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/)) and Vercel's [json-render](https://github.com/vercel-labs/json-render) render only registered components. Ship our library as ready-made catalogs.
2. **MCP Apps** is the stable container for UI inside chat, and both Claude and ChatGPT render it ([MCP blog](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/)). Ship a branded kit that works there.
3. **Agent-operability certification:** a real browser agent operates each component through the accessibility tree. Nobody offers this, and our accessibility work makes it cheap for us.
4. **Governance and audit:** rules-as-code plus signed records per PR, timed for Gartner's predicted push for agent governance in 2027.
5. **IT-managed rollout:** Skills, plugins and a private MCP that an admin installs for the whole company.

## 12. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Figma, Vercel or Cursor ship this free | Stay neutral across all agents and builders; lead on verify depth, the benchmark and agency workflows; be partner-friendly, since they're potential acquirers |
| Rams.ai or 21st.dev win small teams first | Differentiate with themed components plus verify, motion and reduced motion, and agency multi-brand evidence; move fast on the design-partner programme |
| Agents ignore the context | Verify catches the drift anyway, and the benchmark shows the improvement |
| Over-claiming accessibility | Reports always split "automated checks passed" from "needs a human check" |
| Registry compromise spreading to customers' code | Signed releases, provenance, no install scripts, a security page, SOC 2 later |
| MCP and auth spec churn | Thin adapter layer, buy auth, follow the official SDKs |
| Solo-founder load | Serverless, no on-call MVP, services for cash only during design partnerships |
| Enforcement of accessibility laws is soft or delayed | Lead with brand consistency and quality; compliance is the upsell, not the core pitch |

## 13. Lessons from Tailwind Labs

1. Copy-paste components are now a commodity, and AI broke docs traffic as a sales channel.
2. One-time lifetime licences don't fund ongoing work. Use subscriptions from day one.
3. Sell **private, customer-specific value** (their brand, their registry, their audit trail), not public code.
4. Sell **proof**, not generation.
5. Keep costs tiny. Tailwind ran out of runway at about 6 months.
6. Sponsorship and acquisition are real outcomes: Google AI Studio, Vercel and Lovable sponsored Tailwind, and Shopify acquired it.
7. Keep the open-source project healthy: it is the distribution channel, not the product.

## 14. Possible partners and acquirers

Shopify, Vercel (v0), Figma, Knapsack or Supernova (a tuck-in), Lovable, CopilotKit. Build integrations that make us valuable to them without depending on any one of them.

## 15. Next 30 days (after Phase 0 or alongside it)

1. Write the interview script and book 15 agency-owner calls.
2. Spike `npx verify` on our own docs site: token lint plus axe through Playwright, producing a score.
3. Add "use when / don't use when" to every `meta.json` as components are finished.
4. Draft the benchmark protocol: the same prompt to three agents, with and without our registry.
5. Reserve a product name and domain, and check trademarks.

## 16. Decisions so far

- 2026-12-09: positioning "the design system your AI agents follow"; first segment agencies; per-brand subscription pricing; lead with `verify`; finish the core library first (REVAMP.md plan), then the system.
