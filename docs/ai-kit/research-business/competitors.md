# Competitor landscape: "The design system your AI agents follow"

Research date: 2026-12-09. Method: web search plus reading selected pages. Most of the evidence is vendor marketing or docs, and the report says so where it matters. Anything that couldn't be confirmed from a primary or reputable source is marked **unverified**. No numbers were invented. Where a figure is missing, the report says so.

Positioning under test: a private, token-themed component registry (shadcn registry format) served to coding agents over MCP, plus a `verify` step that proves generated UI is on-brand, accessible and production-grade.

---

## 0. Executive summary

1. **The "context" half is crowded and getting cheaper.** Serving a design system to agents over MCP is now table stakes. Figma, Storybook (open source, built in from 10.4 init), Supernova, zeroheight, Knapsack, shadcn (free MCP with private-registry auth), MUI, Mantine, Chakra, HeroUI, Deque, Atlassian, Adobe Spectrum, Salesforce, Maersk and WordPress all ship one. In zeroheight's 2026 survey, 48% of DS teams already run an MCP server.
2. **The "verify" half is where the gap is, and it is filling fast.** In the last quarter alone: Rams.ai (design score 0–100, merge gate, GitHub App + MCP + CI), 21st.dev Design Bug Bot (PR review against tokens and components), Brandrail (MIT, launched 2026-11-13, blocks off-system output), Lovable's built-in drift flagging, Knapsack's conformance measurement, Applitools Figma-vs-built checks, and Deque's free Axe MCP tier (Nov 2026). Most of these check one dimension (tokens, a11y, or pixels). None combines a brand, accessibility, motion/reduced-motion and production-readiness verdict with an evidence receipt.
3. **Industry data supports governance over generation.** In zeroheight's survey (n=123), 59% report UI bypassing the design system, only 17% rate their docs "very AI-ready", and design generation scores −53 net satisfaction. Figma's CPO-level statement at Config India: 17× more lines of code, 1.3× more releases.
4. **The biggest risk is bundling.** Figma (Specs, guidelines, Code Connect, MCP), v0 (Design Systems 2.0), Lovable (design systems with drift checks) and Storybook + Chromatic (MCP + hosted + visual tests) can each add "verify" as a feature. A solo founder has to win on the cross-tool neutral layer and on depth of the verdict, not on context serving.

---

## 1. Design-system platforms adding AI / MCP

### Figma: Dev Mode MCP, Code Connect, Make kits, Specs
- **URL:** https://www.figma.com/blog/design-systems-ai-mcp/ · https://help.figma.com/hc/en-us/articles/32132100833559
- **For agents:** The MCP server gives agents design context (components, variables, Code Connect mappings) and can write to the canvas (`use_figma`). `create_design_system_rules` scans a codebase and writes a rules file. Code Connect maps Figma components to real code components. **Make kits** package npm packages, library variables and guidelines for Figma Make; private packages go to a Figma-hosted private registry on Org/Enterprise plans ([docs](https://developers.figma.com/docs/code/bring-your-design-system-package)). At Config India (Oct 2026) Figma announced **Figma Specs**, a Markdown editor for design rules, plus a centralised design/code library + guidelines context system ([TechCrunch, 2026-10-14](https://techcrunch.com/2026/10/14/figma-announces-new-features-to-define-how-agents-work-on-its-platform/)).
- **Pricing:** Code Connect UI is GA on Organization and Enterprise plans. Private Make-kit registry requires Org/Gov/Enterprise. Specs pricing not stated.
- **Data:** Code Connect cut median task duration by 19.6% and median token use by 29.5% in Figma's own tests. Coverage varied by system, with one system's responses only about 6% Code Connect content ([Figma blog](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)). Vendor-reported.
- **Target:** Every Figma-centric product org.
- **Strengths:** Distribution, owns the design source of truth, supports Claude Code, Codex, Cursor and VS Code/Copilot.
- **Gaps:** Context and guidance, not enforcement. TechCrunch's coverage describes no automated linting or verification of agent output. It is Figma-first, so it is weaker for teams whose source of truth is code. Expensive tiers.
- **Threat: HIGH.** Figma could ship "check against Specs" at any time and already owns the buyer.

### Storybook: MCP addon (`@storybook/addon-mcp`)
- **URL:** https://storybook.js.org/docs/ai/mcp/overview · [10.3 blog](https://storybook.js.org/blog/storybook-mcp-for-react/)
- **For agents:** An MCP endpoint inside the dev server exposes stories, component API and docs. Agents can write stories and run component and **accessibility tests**. From 10.4, `storybook init` offers to install MCP + Vitest + a11y addons automatically. Status: experimental.
- **Pricing:** Free and open source.
- **Strengths:** Huge installed base, and it runs tests, so it already has a partial "verify".
- **Gaps:** React-first, local dev server, no brand or token verdict, no hosted multi-tenant registry (Chromatic fills that).
- **Threat: HIGH** as a free default. Many teams will say "we already have Storybook MCP".

### Chromatic
- **URL:** https://chromatic.com
- **For agents:** Hosts Storybook MCP with auth and access control. Every push refreshes the "UI context your agents use", and every change "by a developer or an agent" is tested in real browsers (visual, a11y, interaction). Some features were marked Q1 2026; current status **unverified**.
- **Gaps:** Visual regression against baselines, not conformance to tokens or rules. 21st.dev (a competitor) frames it that way, and I found no independent evidence of a Chromatic AI reviewer.
- **Threat: MED-HIGH.** Storybook + Chromatic is "context + verify" for the Storybook world.

### Knapsack
- **URL:** https://www.knapsack.cloud
- **Funding:** $10M Series A (Oct 2025, led by Builders VC), $20.8M total ([TechCrunch](https://techcrunch.com/2025/10/09/knapsack-picks-up-10m-to-help-bridge-the-gap-between-design-and-engineering-teams/)). Claims 2.6× revenue growth (vendor claim).
- **For agents:** An MCP server live since the raise, "Intelligent Product Engine" (GA targeted March 2026, **unverified** whether it shipped), ingestion engine, and a DS package bundler (Sept 2026). The site claims it measures whether AI output conforms to the DS, with evals detecting about 7 in 10 drifted AI styling decisions (vendor claim, **unverified**). A commentator notes Knapsack's Sept "design system contract" admits some rules have no automated checker yet ([Niedringhaus](https://derekniedringhaus.substack.com/p/context-isnt-compliance)).
- **Pricing:** Enterprise, not public.
- **Target:** Multi-brand enterprises.
- **Threat: HIGH** in enterprise. This is the closest funded analogue of "system of record + conformance" for agents.

### Supernova
- **URL:** https://www.supernova.io/for-ai
- **For agents:** Official remote MCP (Sept 18, 2025) at per-DS URLs. **Editor MCP** (public beta) gives agents *write* access to docs, tokens, components, skills, contexts and pipelines. "Filtered MCP servers" per team. OAuth, Builder+ role.
- **Pricing:** Starter tier (1 public DS, 3 editors). Pro and Enterprise prices not confirmed.
- **Gaps:** Documentation and tokens platform. It is not a component code registry, and no verification was found.
- **Threat: MED.**

### zeroheight
- **URL:** https://zeroheight.com/mcp/
- **For agents:** Remote MCP (`mcp.zeroheight.com/mcp`), a local npm server, and a Figma Make connector. AI can also maintain the styleguides.
- **Pricing:** Starter reported at $59/editor/mo ($49 yearly), max 5 editors, from a third-party Nov 2026 roundup (**unverify on vendor page**). Adoption tracking is Enterprise-only.
- **Research:** Publishes the most-cited data on the problem (see §6).
- **Gaps:** Docs-centric, with no code registry and no verify.
- **Threat: MED.** It owns the narrative and the DS-lead audience, and could partner with a verifier.

### UXPin Merge + Forge
- **URL:** https://www.uxpin.com/forge
- **For agents:** Forge generates UI "constrained to your component library so it can't go off-brand" (Product Hunt tagline). It uses Merge-synced React libraries (Git/npm) or built-ins (MUI, AntD, shadcn) and outputs JSX. Teams tune adherence via a system-prompt file.
- **Pricing:** AI depends on plan; not confirmed.
- **Gaps:** Generation happens inside UXPin, not inside the developer's agent. Constrained-generation, not verification of arbitrary agent output.
- **Threat: MED.** Same message ("can't go off-brand"), different surface.

### Tokens Studio / Specify / Backlight / Interplay
- **Tokens Studio:** No official MCP found. There is a community `tokensStudioMCP` bridge (**unofficial**).
- **Specify:** No agent/MCP offering found (**unverified**).
- **Backlight, Interplay:** No 2025–2026 agent offering found. Backlight's status is **unverified**; it appeared to wind down earlier (**unverified**).
- **Threat: LOW.**

### Bit Cloud / Hope AI
- **URL:** https://bit.cloud
- **For agents:** A private versioned component registry plus the Hope AI agent and an MCP that lets Cursor and Copilot reuse components and avoid duplicates. Claims 500+ organisations on the platform ([PR Newswire, May 2025](https://prnewswire.com/il/news-releases/bit-cloud-launches-hope-ai-enabling-developers-to-build-complex-applications-in-a-few-hours-302466854.html)).
- **Gaps:** Architecture and reuse focus. Not brand or accessibility verification. Not shadcn-native.
- **Threat: MED.** This is the nearest existing "private component registry for agents".

---

## 2. AI UI generators and their design-system features

| Product | DS feature for AI | Pricing / traction | Threat |
|---|---|---|---|
| **v0 (Vercel)** | **Design Systems 2.0** (≈2026-06-30): import from Figma, Storybook, npm, GitHub or an existing app once, then every chat builds with your components and tokens. v0 also reads private npm credentials ([changelog](https://vercel.com/changelog/v0-now-reads-npm-credentials-from-shared-environment-variables)). Earlier: shadcn registry starter ([docs](https://v0.app/docs/design-systems)). | 4M+ users by Feb 2026 per Vercel (secondary citation). Enterprise has SSO and a training opt-out. | **HIGH.** It owns the shadcn-registry-to-agent path. |
| **Lovable** | Workspace **design systems**: versioned, priority-ordered, all paid plans for React. Wrapping an npm package is Enterprise-only. **It flags raw colors and custom/modified components** ([docs](https://docs.lovable.dev/features/design-systems)). | $13.3B valuation, $400M Series C (Aug 2026). Over $600M run-rate (company claim, Sept 2026) ([AI Magazine](https://aimagazine.com/news/lovable-europes-vibe-coding-platform-crosses-us-600m-arr)). | **HIGH** inside Lovable; zero coverage outside it. |
| **Bolt (StackBlitz)** | No notable DS-governance feature found (**unverified**). | $40M ARR in Feb 2025 (Sacra est.); no newer figure. | LOW |
| **Builder.io Fusion** | **Design System Intelligence** indexes your components and docs so Fusion "designs and codes just like you". Also a Review Agent and Visual Copilot. | DSI is in the Enterprise column. Fusion Pro reported at $24–30/user/mo (third-party). | **MED-HIGH.** An enterprise sales motion with the same pitch. |
| **Anima** | MCP for Claude Code/Cursor; reading your design system is Enterprise-only. Agent skills. | n/a | LOW-MED |
| **Locofy** | Figma/Penpot plugin, CLI and MCP; LDM-token credits. | n/a | LOW |
| **Magic Patterns** | 2.0: import a DS from Figma, Storybook, GitHub or a Chrome extension; `@Library/Button` references and presets. Also publishes a Storybook MCP addon. | $6M Series A (Nov 2025, Standard Capital). 1,500+ product teams; about $1M ARR and profitable before the round (secondary) ([blog](https://magicpatterns.com/blog/series-a-and-magic-patterns-2-0)). | MED |
| **Subframe** | Visual editor with its own component system and React/Tailwind export. | Free + about $29/editor Pro (third-party). | LOW |
| **Tempo Labs** | AI design tool for React; uses your components. | $5M seed (Oct 2025, YC, General Catalyst et al.) | LOW |
| **Polymet** | AI design to code (YC S24). | Freemium credits. | LOW |
| **Onlook** | Open-source visual editor for code (YC 2025), 8.5k+ stars. | n/a | LOW |
| **Uizard, Relume** | No meaningful DS-for-agents features found (**unverified**). | n/a | LOW |
| **Google Stitch / DESIGN.md** | Open spec (Apache-2.0): a single file with YAML tokens plus prose, with DTCG export. It travels to Claude Code, Cursor and Gemini CLI ([Google blog](https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/), [spec](https://raw.githubusercontent.com/google-labs-code/design.md/main/docs/spec.md)). | Free. | **MED-HIGH** as a standard: it commoditises the "rules file". Opportunity: emit and consume it. |
| **Glue (YC W26)** | Open-source Mac design canvas for coding agents; annotations export to source file and line. | $4M seed per aggregator (**unverified**). 2-person team. | LOW-MED |
| **21st.dev** | **21st MCP** (ex-Magic MCP, about 5.7k GitHub stars, 12k+ components) **and Design Bug Bot**: GitHub PR review against your components, tokens and typography, with proposed fixes and visual evidence. | About $500k seed (YC W26, aggregators). Credit plans; prices conflict between sources. | **HIGH.** Closest single competitor to "registry + verify" aimed at the same agent users. |
| **shadcn** | MCP server (CLI 3.0, Aug 2025). Multiple namespaced registries, **private registries with Bearer/API-key headers**, private GitHub registries (Aug 2026) ([docs](https://ui.shadcn.com/docs/registry/authentication)). | Free / OSS. | **HIGH** as commoditiser: a private registry over MCP is free plumbing. It is also our distribution channel. |
| **MUI / Mantine / Chakra / HeroUI** | Official MCPs: `@mui/mcp`, `@mantine/mcp-server` (+ llms.txt, skills), `@chakra-ui/react-mcp` (Pro templates via key), `@heroui/react-mcp` (HeroUI markets "UI for agents"). | Pro tiers gate premium content. | MED. Their docs MCPs are free; none theme to *your* tokens or verify. |
| **Untitled UI** | Community MCP (`sbilde/untitledui-mcp`); Pro components need a licence key. | Paid licence. | LOW-MED |
| **Tailwind Plus** | No official MCP found (**unverified**). | Paid licence. | LOW |

---

## 3. Governance and verification for AI-generated UI

| Name | What it verifies | Surfaces | Pricing | Threat |
|---|---|---|---|---|
| **Rams.ai** (https://rams.ai) | Changed UI vs components, tokens, spacing and type scale, plus a11y, color, typography, motion, UX and "craft". A single 0–100 design score with file/line fixes. Can merge-gate on critical findings. React, Vue and SwiftUI. Rule count reported as 258–356 across versions. | GitHub App, MCP, agent skill, CI Action | Free (1 public repo). Paid from $33/mo yearly; "Gate" tier from $999 (third-party, Sept 2026, **verify**). | **HIGH.** The closest match to our `verify`. |
| **21st Design Bug Bot** | PR review against your components, tokens and typography, with fixes and visual evidence. | GitHub | Not public | **HIGH** |
| **Brandrail** | Sits between agent and repo, checks against a config of tokens, component schemas and patterns, blocks non-compliant output, and feeds corrections back. Audit logs, pre-commit, Figma/Storybook sync. React, Vue, Svelte. | Claude Code, Cursor | Free, MIT (launched 2026-11-13; maker not named) ([Emergent](https://emergent.sh/news/brandrail-launches-enforce-design-systems)) | MED. Open source can undercut a paid verify. |
| **design-rails** (StartupBros) | Derives DESIGN.md + DTCG tokens from your code and enforces them in CI. | GitHub | OSS | LOW-MED |
| **Designesy Guardrails** | Turns a DS into an agent file plus lint. Admits its component contract is heuristic. | n/a | **unverified** | LOW |
| **Evil Martians design-lint** | An Oxlint plugin that fails builds on raw hex ([post](https://evilmartians.com/chronicles/ai-makes-design-system-guardrails-mandatory-this-framework-delivers-them)). | CI | OSS | LOW (pattern, not product) |
| **Salesforce slds-linter + validate skill**, **Fluent lint/visual loops** | In-house DS verification (per Deloumeau-Prigent's study, via Niedringhaus). | Internal | n/a | Shows enterprise DS teams build it themselves. |
| **Deque Axe MCP Server** | axe-core `analyze` + AI `remediate`. Bundled in Axe DevTools (Feb 2026); **free plan** with unlimited scans (Nov 2026) ([Deque](https://www.deque.com/blog/axe-devtools-for-web-now-includes-axe-mcp-server-for-earlier-fixes-and-faster-delivery/)). | Copilot, Cursor, Claude Code, Windsurf | Free tier + paid | **MED-HIGH.** Commoditises the a11y part of verify. Integrate it, don't compete. |
| **Evinced MCP Tools / Autopilot / Harness / Resolve** | Pre-code guidance, browser-based analysis of drafted code, and fix-retest loops ([SD Times](https://sdtimes.com/accessibility/evinced-harnesses-agentic-coding-to-fix-accessibility-problems/)). | IDE agents | Enterprise | MED |
| **Level Access** | Accessibility MCP server, AI agents, AI fix suggestions in GitHub PRs. | MCP, GitHub | Enterprise | MED |
| **WebAbility MCP** | WCAG scan, fix and verify over MCP (proprietary). | MCP | n/a | LOW |
| **Stark** | No agent/MCP offering found (**unverified**). | n/a | n/a | LOW |
| **Applitools Eyes** | Figma frames as baselines vs built UI. MCP server for coding agents. | CI, MCP | Enterprise | MED |
| **Percy, Argos, Lost Pixel, uiMatch** | Visual regression, Figma-vs-built (Percy, uiMatch). | CI | Various | LOW-MED |
| **Qodo Design Review Agent** | Early design-to-code review feature. | PR | n/a | LOW-MED |
| **Cursor Bugbot, CodeRabbit** | General PR review, not DS-aware. | PR | Paid | LOW now, MED if they add DS rules. |
| **Omlet (Zeplin)** | Component adoption analytics (codebase scan, dashboards, VS Code). No AI-agent features found. | CLI, web | n/a | LOW. Adoption analytics for *agent-written* code is a gap. |
| **Story UI (Southleft)** | Generates layouts from your DS in Storybook. Badges stories Verified / Issues / Not verified (per Niedringhaus). | Storybook | OSS | LOW-MED |
| **OODS Foundry / Stage1** | Verification "receipts" (checks run, not run, content hash). Stage1 measures live sites against Figma/CSS tokens. | n/a | **unverified** | LOW, but the right idea. |
| **Kilo** | Repo-aware agents load DS context as skills, plus an automated PR reviewer that enforces guardrails ([page](https://kilo.ai/design-systems-for-ai-agents)). The drift linter is still an idea in their blog. | Agent platform | Teams/Enterprise | MED |

---

## 4. Startups explicitly pitching "design system for AI agents" or "brand guardrails"

- **21st.dev** (YC W26). Its launch is framed as "Infrastructure for AI agents". MCP + Design Bug Bot.
- **Rams.ai**. Design review for agent output.
- **Brandrail** (OSS, Nov 2026). "Enforce design systems in Claude Code."
- **Glue** (YC W26). "No design tools with AI as the primary user."
- **HeroUI** (YC S24). Positions itself as UI for agents.
- **Knapsack**. Wants to be "the canonical system of record agents use".
- **Supernova**. "Make every AI agent an expert in your product."
- **UXPin Forge**. "AI constrained to your component library, so it can't go off-brand."
- **Kilo**. A "design systems for AI agents" landing page.
- No a16z, Sequoia or Greylock thesis specifically on "design systems for agents" was found (**unverified**; not found ≠ doesn't exist). Foundation Capital and Designer Fund published an "AI in Design 2026" report (not reviewed in detail).

---

## 5. What competitors and practitioners have learned

1. **Context ≠ compliance.** 18 of 21 open-source systems studied have an official MCP channel, and nearly all stop at lookup ([Niedringhaus, citing Deloumeau-Prigent](https://derekniedringhaus.substack.com/p/context-isnt-compliance), [repo](https://github.com/kaelig/state-of-ai-in-design-systems)).
2. **Rules files are costly and noisy.** Atlassian found DESIGN.md used about 92% more tokens than its MCP server (7.21M vs 3.75M reported), with about 2.7× run-to-run variance, yet looked more on-brand ([Atlassian](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice); figures via secondary write-ups). A follow-up found CLI usage beat MCP by 60%, so its skill now defaults to the CLI.
3. **Agents guess without context, and context alone still drifts.** 1Password found agents misplaced tokens, used raw HTML instead of primitives and ignored PR templates. The fix was MCP + 8 narrow skills + tests + human labels. "The agent's output ceiling is the quality of its input." ([1Password](https://1password.com/blog/agent-driven-design-system)). Their advice: measure rewrite rate and primitive usage before speed.
4. **Generated UI silently drops requirements.** The "Design Theater" study (120 interfaces, 5 tools) found about 1 in 4 stated design rationales unimplemented and up to 34% of functional requirements missing (via Niedringhaus).
5. **Linters hide what they didn't check.** Verify output should report checks run, checks not run and "can't tell" (axe "incomplete", W3C EARL), plus a content hash of the artifact.
6. **Deterministic over probabilistic.** Practitioners prefer lint, type and architecture tests to LLM reviewers (cost and nondeterminism), scoped to changed code.
7. **Code Connect coverage is uneven.** Figma's own case shows about 6% Code Connect content in one system's responses, so mapping completeness is a real problem.

---

## 6. Public market data (summary)

- **zeroheight, State of AI in Design Systems 2026** (n=123, mostly in-house DS leads at mid-to-large tech companies) ([page](https://zeroheight.com/resources/state-of-ai-in-design-systems/)): 82% use AI; 61% say usage grew significantly; 74% use Claude; 56% use Figma Make; 48% run an MCP server; **17%** rate docs "very AI-ready"; **59% report UI bypassing the DS**; 44% of orgs tolerate shadow AI; 50% say shadow AI creates real problems; design generation net satisfaction **−53**; 67% say AI is somewhat or way overhyped; top concern is **output quality**. A webinar page cites a different cut (56% using AI, 15% say it lives up to the hype); treat that as a separate dataset.
- **Figma (Config India, Oct 2026):** 17× more lines of code produced, 1.3× more releases ([TechCrunch](https://techcrunch.com/2026/10/14/figma-announces-new-features-to-define-how-agents-work-on-its-platform/)).
- **Figma Code Connect:** −19.6% median task duration, −29.5% median tokens (vendor).
- **Market scale of the generators that would consume our registry:** Lovable over $600M run-rate (company claim) at a $13.3B valuation; v0 4M+ users (Vercel, Feb 2026); Bolt $40M ARR (Feb 2025, Sacra est.).

---

## 7. Competitor map

| Player | Context to agents (MCP / registry) | Themed to customer tokens | Works in any agent | Verify: brand/tokens | Verify: a11y | Verify: motion / reduced-motion | Evidence receipt / audit | Price signal | Threat |
|---|---|---|---|---|---|---|---|---|---|
| Figma (MCP, Code Connect, Specs, Make kits) | ●●● | ●● (via variables) | ●●● | ○ | ○ | ○ | ○ | Org/Ent | HIGH |
| v0 Design Systems 2.0 | ●●● | ●●● | ● (v0 only) | ● | ○ | ○ | ○ | v0 plans | HIGH |
| Lovable design systems | ●● | ●●● | ○ (Lovable only) | ●● (flags drift) | ○ | ○ | ○ | Paid/Ent | HIGH (in-platform) |
| shadcn registry + MCP | ●●● | ●● | ●●● | ○ | ○ | ○ | ○ | Free | HIGH (commoditiser) |
| Storybook MCP + Chromatic | ●●● | ● | ●●● | ● (visual diff) | ●● | ○ | ●● (build history) | Free / Chromatic paid | HIGH |
| Knapsack | ●●● | ●●● | ●●● | ●● (claimed) | ? | ? | ● | Enterprise | HIGH (enterprise) |
| Rams.ai | ● (MCP) | ○ | ●●● | ●●● | ●● | ● (motion category) | ● (score) | $33/mo to $999+ | HIGH |
| 21st.dev (MCP + Design Bug Bot) | ●●● (public library) | ○ | ●●● | ●● | ? | ○ | ● | Credits | HIGH |
| Builder.io Fusion DSI | ●● | ●●● | ● (Fusion) | ● | ○ | ○ | ○ | Enterprise | MED-HIGH |
| Supernova | ●●● (read + write) | ●● (tokens) | ●●● | ○ | ○ | ○ | ○ | Tiered | MED |
| zeroheight | ●● | ● | ●●● | ○ | ○ | ○ | ○ | $49–59/editor | MED |
| UXPin Forge | ●● | ●●● | ○ (UXPin) | ●● (constrained gen) | ○ | ○ | ○ | Plan-based | MED |
| Bit Cloud / Hope AI | ●●● (private registry) | ● | ●● | ○ | ○ | ○ | ● (versions) | n/a | MED |
| Google DESIGN.md | ● (file) | ●● | ●●● | ○ (CLI lint **unverified**) | ○ | ○ | ○ | Free | MED-HIGH (standard) |
| Brandrail (OSS) | ● | ●● (config) | ●● | ●● (blocks) | ? | ○ | ●● (audit logs) | Free MIT | MED |
| Deque / Evinced / Level Access | ○ | ○ | ●●● | ○ | ●●● | ○ | ●● | Free to Ent | MED-HIGH (a11y slice) |
| Magic Patterns | ●● | ●● | ● | ○ | ○ | ○ | ○ | Series A | MED |
| MUI / Mantine / Chakra / HeroUI MCPs | ●● (their library) | ○ | ●●● | ○ | ○ | ○ | ○ | Free / Pro | MED |
| Omlet | ○ | ○ | n/a | ● (adoption) | ○ | ○ | ● | n/a | LOW |
| **Us (proposed)** | ●●● private shadcn registry + MCP | ●●● | ●●● | ●●● | ●●● | ●●● | ●●● | ? | n/a |

Legend: ●●● strong, ●● partial, ● weak, ○ none found, ? unknown.

---

## 8. White space nobody covers well

1. **A neutral verify gate that works across every agent and builder.** Lovable and v0 verify only inside their own walls. Figma and zeroheight provide context only. Rams and Design Bug Bot are PR-time, GitHub-centric reviewers. No one offers one verdict that runs in the agent loop (MCP tool), at pre-commit, in CI *and* on exports from Lovable/v0/Bolt projects.
2. **Multi-dimension "production-grade" verdicts.** Tools split into tokens/brand (Rams, Brandrail, Bug Bot), a11y (Deque, Evinced), pixels (Chromatic, Applitools) and requirements (no one). **Motion and reduced-motion compliance, focus management, and interaction-state completeness** (hover, focus, disabled, loading, error, empty) are essentially unaddressed. This matches the library's existing strengths.
3. **Evidence receipts.** Almost no checker reports what it *didn't* verify or binds a result to a content hash. An auditable "on-brand certificate" per PR or per artifact (useful for agencies, regulated industries and accessibility compliance like the EAA) is open.
4. **Themed components, not just rules.** Most offerings hand agents *rules about* a design system. Few hand agents *ready-made, already-themed, accessible, animated components* in the customer's tokens from a private registry, so the agent copies correct code instead of reinterpreting rules. Bit is closest but not shadcn/Tailwind v4-native or brand-themed.
5. **The mid-market and agencies.** Knapsack, Figma Enterprise, Builder DSI and Lovable Enterprise sell to large orgs. The roughly 17% "AI-ready docs" stat suggests most teams have no machine-readable system at all. A turnkey "tokens in, private registry + MCP + verify out" for startups, agencies and SMBs (priced like Rams, not like Knapsack) is underserved.
6. **Drift analytics for agent-written code.** Omlet measures human adoption. No one reports the agent bypass rate, rewrite rate and primitive-usage trend (1Password's suggested metrics) as a dashboard.
7. **Interop with open specs.** Ingest and emit DESIGN.md + DTCG + shadcn registry rather than proprietary formats. This positions us as the enforcement layer for Google's spec and Figma Specs, not a rival to them.

---

## 9. Five biggest threats

1. **Figma bundles verification into Specs, guidelines and MCP.** It owns the buyer and the design source of truth, already ships "steering" tools, and stated intent at Config India. If "check against Specs" ships, context-plus-verify becomes a Figma feature.
2. **Rams.ai and 21st.dev Design Bug Bot get to "verify" first.** Both already sell DS-aware PR review to the same agent-using devs, at $33/mo+ (Rams) and with an existing distribution of thousands of MCP users (21st). Rams even has a motion category and a merge gate.
3. **v0 and Lovable make in-platform governance "good enough".** v0 DS 2.0 imports shadcn registries, and Lovable flags raw colors and custom components. Builders who live inside one tool won't pay for an external verifier.
4. **Commoditisation of plumbing by free OSS.** shadcn's MCP with private-registry auth, Storybook MCP (default in init), Google's DESIGN.md, Brandrail (MIT), and Deque's free Axe MCP tier mean that registry, MCP, rules and a11y scanning are each free. A paid product must be a superior verdict, not glue.
5. **Enterprise DS platforms with funding and accounts.** Knapsack ($20.8M raised, claims conformance measurement), Supernova (write-capable MCP) and Builder.io DSI can add verification into existing enterprise contracts faster than a solo founder can sell one.

---

## 10. Ten key quotes and data points

1. **59%** of DS practitioners report UI bypassing the design system; only **17%** rate docs "very AI-ready"; **48%** run an MCP server (n=123). [zeroheight 2026](https://zeroheight.com/resources/state-of-ai-in-design-systems/)
2. Design generation has the lowest net satisfaction of any AI DS use: **−53**. The top concern is output quality, not job loss. [zeroheight 2026](https://zeroheight.com/resources/state-of-ai-in-design-systems/)
3. "There are 17-times more lines of code being produced today than in the past" (Figma), versus only 1.3× more releases. [TechCrunch, 2026-10-14](https://techcrunch.com/2026/10/14/figma-announces-new-features-to-define-how-agents-work-on-its-platform/)
4. **18 of 21** open-source design systems have an official MCP channel; nearly all stop at lookup. [Niedringhaus, "Context isn't compliance"](https://derekniedringhaus.substack.com/p/context-isnt-compliance), citing [Deloumeau-Prigent](https://github.com/kaelig/state-of-ai-in-design-systems)
5. Atlassian: DESIGN.md used about **92% more tokens** than its MCP server, with about 2.7× variance, but produced more on-brand UI. [Atlassian blog](https://www.atlassian.com/blog/ai-at-work/atlassians-design-md-is-here-what-we-learned-testing-portable-design-context-in-practice) (figures via secondary analyses)
6. "The agent's output ceiling is the quality of its input." (1Password, after agents misused tokens and raw HTML) [1Password](https://1password.com/blog/agent-driven-design-system)
7. Figma Code Connect: **−19.6%** median task time, **−29.5%** median tokens (vendor test). [Figma](https://figma.com/blog/the-benefits-of-code-connect-in-mcp)
8. "Design Theater" study: about **1 in 4** stated design rationales unimplemented across 120 generated interfaces from 5 tools; up to 34% of functional requirements missed. [via Niedringhaus](https://derekniedringhaus.substack.com/p/context-isnt-compliance)
9. Lovable's design systems "catch raw colors, custom or customized components, and other deviations", so verification is already an in-platform feature. [Lovable docs](https://docs.lovable.dev/features/design-systems)
10. Money flowing to the space: Knapsack $10M Series A ($20.8M total) [TechCrunch](https://techcrunch.com/2025/10/09/knapsack-picks-up-10m-to-help-bridge-the-gap-between-design-and-engineering-teams/); Magic Patterns $6M Series A, 1,500+ teams [blog](https://magicpatterns.com/blog/series-a-and-magic-patterns-2-0); Lovable $13.3B valuation [AI Magazine](https://aimagazine.com/news/lovable-europes-vibe-coding-platform-crosses-us-600m-arr); Deque made Axe MCP free (Nov 2026) [Deque](https://www.deque.com/blog/tag/axe-mcp-server/).

---

## 11. Implications (brief)

- Don't sell "MCP for your design system". That is free now. Sell the **verdict**: a multi-dimension, deterministic, receipt-backed `verify` (tokens, a11y via axe, motion and reduced-motion, interaction states, registry-component usage), runnable as an MCP tool, pre-commit, CI and a GitHub check.
- Make the private themed registry the **onboarding wedge** (tokens in, themed accessible components out), and verification the **retention and paid layer**.
- Interoperate with DESIGN.md, DTCG, shadcn registry, Storybook MCP and Axe MCP rather than rebuilding them.
- Watch Rams.ai and 21st Design Bug Bot pricing and features monthly. They are the direct comparables.

## Sources not fully verified

The Rams pricing, Fusion pricing, zeroheight Starter pricing, Glue's $4M, 21st.dev's $500k, the Atlassian token numbers (secondary) and the Knapsack eval figures come from secondary or vendor sources. Check them before quoting externally.
