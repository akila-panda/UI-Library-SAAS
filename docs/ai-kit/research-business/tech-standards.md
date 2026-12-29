# Technology, standards and distribution: feasibility for "The design system your AI agents follow"

Research date: 2026-12-09. Method: web search plus a few direct page reads. Many facts below come from search
summaries of official pages and were not all opened one by one. Each claim carries a confidence tag:

- **[verified]** means I read the official page, or several official sources agree.
- **[secondary]** means it comes from third-party coverage or a search summary of an official page I didn't open.
- **[unverified]** means sources conflict or I found no source.

Product under study: an MIT animated React library (React, Tailwind v4, Motion, shadcn registry) with built-in tokens,
reduced-motion and accessibility support. The paid product adds:
- a private registry themed with each customer's tokens
- delivery to AI coding agents over MCP
- a `verify` step that checks generated UI is on-brand, accessible and production-grade.

---

## 1. Standards and their 2025–2026 status

### MCP (Model Context Protocol)
- **Spec versions.** 2024-11-05, then 2025-03-26 (added Streamable HTTP), 2025-06-18, 2025-11-25, and **2026-07-28,
  the current stable version** [verified via the official MCP blog, the Claude blog, the Google Developers blog and AAIF].
  - 2026-07-28 makes the core **stateless**. The `initialize` handshake (SEP-2575) and the `Mcp-Session-Id` header
    (SEP-2567) are removed, so any request can reach any instance behind a round-robin load balancer.
  - Tasks moved out of the core spec and became an official extension.
  - The release also adds cacheable tool catalogs, header-based routing and tighter auth (clients must validate `iss`
    per RFC 9207, SEP-2468) [secondary].
  - The official TypeScript, Python, Go, C# and Rust SDKs support it [secondary].
  - **Implication:** a stateless remote server fits Workers or serverless hosting with no session store. This is the
    easiest MCP to host yet.
- **Auth.** OAuth 2.1 with protected-resource metadata.
  - 2025-11-25 recommended Client ID Metadata Documents (CIMD, SEP-991) over Dynamic Client Registration. DCR stays
    for backward compatibility.
  - 2025-11-25 also added OIDC discovery, OAuth client credentials (SEP-1046) and enterprise-managed authorization
    (SEP-990, "Cross App Access") [secondary: WorkOS, Auth0 and Descope summaries of the official changelog].
  - **Implication:** hand-rolling MCP OAuth is the biggest auth burden. Buy it (WorkOS AuthKit, Stytch, Auth0, Descope,
    Clerk) or use Cloudflare's `workers-oauth-provider`.
- **Remote servers** are now normal. Claude, ChatGPT/Codex, Cursor, VS Code and others connect to HTTPS endpoints.
- **Official MCP Registry** (registry.modelcontextprotocol.io).
  - It holds metadata only (`server.json`) and supports `remotes` for hosted servers. Namespaces are verified by
    GitHub, DNS or HTTP [secondary].
  - Official docs still label it "preview". One count put it at about 53.5k entries by Oct 2026 [secondary]. GA status
    is **unverified**.
  - Downstream directories increasingly sync from it.
- **Governance.** The **Agentic AI Foundation (AAIF)** launched under the Linux Foundation on 2025-12-09.
  - Donated at launch: MCP (Anthropic), AGENTS.md (OpenAI) and goose (Block).
  - Platinum members: AWS, Anthropic, Block, Bloomberg, Cloudflare, Google, Microsoft, OpenAI [verified: LF press
    release and several outlets].
  - A2A joined AAIF in Aug 2026 [secondary].
  - **Implication:** MCP is a safe, vendor-neutral bet.
- **MCP Apps (SEP-1865).**
  - The interactive UI extension (`io.modelcontextprotocol/ui`) renders `ui://` resources in sandboxed iframes and
    talks to the host over JSON-RPC.
  - It was proposed 2025-11-21 by Anthropic, OpenAI and the MCP-UI maintainers, and declared stable as the first
    official extension on 2026-01-26 [verified via the official blog/SEP].
  - Client support: Claude web and desktop, goose, and ChatGPT via the Apps SDK lineage [secondary].
  - **Opportunity:** a `preview_component` tool could render the themed component live inside the chat.

### AGENTS.md
- AGENTS.md is plain Markdown at the repo root for agent instructions. Codex, Cursor, Copilot, Gemini CLI, Jules and
  others read it. Claude Code reads CLAUDE.md, and AGENTS.md can be imported into it.
- It is now an AAIF project [verified]. More than 60k repos use it [secondary].
- **Evidence it works:** Vercel's evals (Jan 2026) compared an 8 KB compressed docs index in AGENTS.md against
  Skills on Next.js 16 API tasks [secondary: Vercel blog via summaries].

  | Setup | Pass rate |
  |---|---|
  | No docs | 53% |
  | Skills (best case, explicitly prompted) | 79% |
  | 8 KB docs index in AGENTS.md | 100% |

  Skills were often not invoked. **Lesson:** always-loaded, compact, version-matched pointers beat "the agent will
  fetch it when needed".

### llms.txt
- llms.txt is a proposed convention, not a standard.
- Adoption estimates range from about 6–10% of top domains (seen as high as 28% in a tech-skewed sample).
- Ahrefs (May 2026) found **97% of llms.txt files got zero requests**. No major AI provider commits to reading them
  [secondary: Ahrefs, Common Crawl, SEOmator].
- **Implication:** publish one because it's cheap and coding agents fetch it when users paste a docs URL. It is not a
  distribution channel.

### Claude Code skills and plugins
- **Agent Skills** (a folder with `SKILL.md`, optional scripts and resources) was published as an open standard at
  agentskills.io in Dec 2025. OpenAI adopted the same format for Codex/ChatGPT [secondary].
- Claude Code **plugins** bundle skills, slash commands, subagents, hooks and MCP server configs. They are distributed
  through "marketplaces", which are git repos added with `/plugin marketplace add owner/repo`.
- There is an official Anthropic marketplace plus many community ones. Exact listing criteria for the official one are
  **unverified**.
- **Implication:** a plugin is the best one-command install for Claude Code users. It can ship the MCP config, a
  `verify` hook (for example PostToolUse on Edit/Write) and a design-system skill together.

### Cursor
- **Rules:** `.cursor/rules/*.mdc` files.
- **Plugins** launched in Cursor 2.5 (forum post dated 2026-02-17). They bundle rules, skills, agents, commands, MCP
  servers and hooks. The manifest is `.cursor-plugin/plugin.json` [secondary: Cursor docs].
  - The official marketplace is reviewed by hand. Submit at cursor.com/marketplace/publish.
  - Team/Enterprise **private team marketplaces** can auto-install "required" plugins. This is a very relevant
    enterprise wedge.
  - The community directory is cursor.directory.
  - One source dates the plugin spec to Nov 2026. This conflicts with the Feb 2026 forum post and is **unverified**.

### OpenAI (Codex, Apps SDK)
- The Apps SDK is built on MCP plus UI (it fed into MCP Apps). ChatGPT app submissions opened 2025-12-17.
- OpenAI now runs a **shared plugin directory for ChatGPT and Codex** [secondary: developers.openai.com].
  - Plugins can contain remote MCP (needs a stable public HTTPS endpoint), skills, or both.
  - Review is manual, and a privacy policy is required.
  - Plugins may not link directly to checkout or upgrade flows. **This matters for a paid product:** monetize outside
    the listing.
- Codex reads AGENTS.md and supports MCP.

### A2A (Agent2Agent)
- Google launched it in 2025 and it moved to the Linux Foundation in June 2025. v1.0 shipped in March 2026, and it
  joined AAIF in Aug 2026 [secondary].
- It handles agent-to-agent coordination, not tool or context delivery. **Not needed for v1.** Revisit only if
  customers run multi-agent pipelines that want a "design reviewer agent" endpoint.

### W3C Design Tokens (DTCG)
- **First stable version is 2025.10, published 2025-10-28** [verified: W3C CG and designtokens.org].
  - It has three modules: Format, Color, and Resolver. The Resolver handles theming and contexts such as light/dark
    and brands.
  - Reference implementations include Style Dictionary, Tokens Studio and Terrazzo.
  - Style Dictionary v5 targets DTCG 2025.10, and Tokens Studio exports DTCG (`$value`/`$type`) by default
    [secondary].
- **Implication:** make DTCG JSON the canonical customer input. Multi-brand and light/dark support comes through the
  Resolver module.

### shadcn registry
- CLI 3.0 (Aug 2025) added **namespaced registries** (`@acme/button`), configured in `components.json` under
  `registries` with a `{name}` URL template [verified: ui.shadcn.com].
- **Private registries** support per-namespace auth [verified: shadcn auth docs]:
  - Bearer header, custom API-key headers, or query `params`, with `${ENV_VAR}` expansion.
  - The CLI distinguishes 401, 403 and 429 responses [secondary].
  - shadcn's own guidance: HTTPS, rate limiting, token rotation and expiry, and access logging.
- Installing from private GitHub repos arrived in Aug 2026 [secondary].
- The **shadcn MCP server** works with any compliant registry. It reads the registry index (`registry.json`) with no
  extra opt-in [verified: shadcn docs].
  - **Consequence:** every customer's agent can already browse and install from our private registry for free through
    shadcn's MCP. Our own MCP must add value beyond install, namely tokens, rules, examples and verify.
- Registry items can carry `cssVars` and `css`, and there are theme/style item types. Per-customer token injection at
  serve time is therefore natural: generate the item JSON with the customer's `@theme` vars.
- There is a public registry directory at ui.shadcn.com/directory. Listing criteria are **unverified**.
- "Open in v0" support for registries: Vercel has shown registry items opening in v0. Current mechanics are
  **unverified** (search found nothing current).

### Figma
- The **Figma MCP server** has a hosted remote endpoint (`mcp.figma.com/mcp`) and a desktop local server [secondary:
  Figma blog/help, with some conflicting third-party pages].
- Tools include design context, variables and code-connect mapping, plus `create_design_system_rules`.
  `create_design_system_rules` is said to be plan-gated (**unverified**).
- **Code Connect** maps Figma components to code components and passes them through MCP.
- **Implication:** Figma is both a token source (variables become DTCG) and a competitor for "design context for
  agents". Integrate, don't fight. Accept a Figma variables export and read the Code Connect mapping.

### Storybook MCP and component manifests
- `@storybook/addon-mcp` serves `/mcp` on the dev server. A **components manifest** (JSON built from CSF plus prop-type
  extraction plus JSDoc) gives agents names, props and examples [verified: storybook.js.org docs 10.3–10.5].
- It is still "preview" and React-only. The docs say the manifest omits values not explicit in source, such as tokens
  defined elsewhere. That gap is exactly ours.
- A `@storybook/mcp` package exists for hosted Storybooks.
- **Implication:** this is a direct, free substitute for the "component catalog to agent" half of the product.
  Differentiate on themed tokens, verify, and hosted private multi-tenant delivery.

### Custom Elements Manifest and React docgen
- The Custom Elements Manifest (CEM) is the web-components schema. It is irrelevant for React except as a design
  reference.
- For React prop schemas, use `react-docgen-typescript`, `react-docgen`, or the TypeScript compiler API, or
  `ts-morph`, to emit JSON Schema.
- **Implication:** generate one machine-readable manifest per component at build time (props, variants, slots, a11y
  notes, motion behaviour, token dependencies). It feeds MCP tools, llms.txt, AGENTS.md snippets and the verifier.
  Roughly 3–5 days of work.

---

## 2. How agents choose and use components today

- **Design System Bench v1** (21st.dev, 2026-11-16) is the closest real benchmark [verified, page read].
  - Setup: 20 tasks from 6 OSS repos with design systems (Supabase, PostHog, Cal, Trigger.dev, Polar, Plane),
    14 models in their native agents.
  - Reuse: agents used the **same DS component as the human 61%** of the time, another DS component 15%, and
    hand-built 7%. Button and Badge were the most often rewritten.
  - Top score: 85 (Claude Code + Fable 5.2).
  - **Hidden checklist coverage was 44–59% vs 98% for humans.**
  - Harness matters: the same model scored 69 vs 80 in different agents.
  - **Takeaway:** even with the DS in the repo, about a quarter of UI drifts and roughly half of the implicit
    requirements (states, a11y, edge cases) are missed. That is the gap `verify` targets.
- **Accessibility of generated UI.**
  - A11yn (arXiv 2510.13914) built the RealUIReq-300 benchmark. Reward tuning on axe-style violations cut its
    "inaccessibility rate" by 60%, which implies base models produce frequent WCAG violations.
  - PACE (ASSETS '26) and Guriţă & Vatavu (W4A '25) find accessibility-oriented prompting helps but doesn't eliminate
    violations.
  - Calò et al. (2026) found 541 semantic violations across 300 LLM interfaces using an LLM judge validated with fault
    injection [secondary].
- **Library and API hallucination.** arXiv 2509.22202 documents non-existent members of real libraries. PayPal's
  write-up reports wrong components and bad token paths without DS context (anecdotal).
- **Context changes output.**
  - Vercel: 53% to 100% with an 8 KB AGENTS.md index.
  - A small "told vs known" ablation (n=9) found being *told* about the DS predicted quality. This is indicative only.
- **Leaderboards.**
  - LMArena's WebDev Arena (now part of Text/Code Arena) ranks models on human preference for generated web apps.
    Top entries change month to month.
  - Design Arena (YC) is a crowdsourced design-quality benchmark [secondary].
  - Neither measures adherence to a *specific* design system or accessibility. **There is no public "brand adherence"
    eval.** A published eval would be a credible marketing asset (see moats).
- **Best practices for agent-facing docs** (consensus across Vercel, shadcn, Anthropic and Cursor guidance)
  [secondary/synthesis]:
  - Keep always-on context small (a few KB): a compact index, not full docs.
  - Make docs version-matched and fetchable on demand (per-component Markdown/JSON).
  - Use few, well-named MCP tools with precise descriptions. Tool definitions consume context in every turn.
    Prefer `search` then `get` over dozens of tools.
  - Give **do/don't examples**. Name forbidden patterns (arbitrary Tailwind values, raw hex, `div` buttons).
  - Close the loop with executable checks (lint, tests). Agents fix what a failing command tells them.
- **Context-window limits.** Frontier models offer 200k to 1M+ tokens. Practical constraints are tool-catalog bloat
  and attention dilution, not raw limits. Keep per-component payloads under about 2–4k tokens.
  - 2026-07-28 cacheable tool catalogs help [secondary].
  - These figures are guidance, not measured for this product.

---

## 3. Verification technology: what can be automated reliably

| Check | Tooling | Reliability | Notes |
|---|---|---|---|
| WCAG rule violations (DOM) | axe-core via `@axe-core/playwright`, Storybook a11y addon | High precision, partial coverage | Deque's own study: about **57% of issues** found automatically (16 of 50 WCAG 2.1 AA SC). axe is built for zero false positives [verified Deque, vendor data] |
| Keyboard and focus behaviour | Playwright scripted tab order, focus-visible assertions | Medium | Needs per-component interaction scripts. We have these for our own components, not for arbitrary generated pages |
| Reduced motion | Playwright `emulateMedia({ reducedMotion: 'reduce' })` + assert no transforms/animations (`getAnimations()`) | High for our components | Motion's `useReducedMotion` / `MotionConfig reducedMotion="user"` |
| Forced colors / high contrast | Playwright `forcedColors: 'active'` + screenshot | Medium | Pixel review is partly human. Playwright supports `forcedColors` emulation in Chromium. Not re-verified in this search |
| Contrast with OKLCH tokens | Compute with culori or colorjs.io against WCAG 2.x ratios at token-generation time | **Very high** (deterministic) | WCAG 2.x is still the compliance standard. WCAG 3 contrast is TBD and APCA was dropped from the draft (Roselli, Apr 2026) |
| Token adherence (no raw hex/px, no arbitrary values) | `eslint-plugin-better-tailwindcss` (v4 support, reads `@theme` entry point); `eslint-plugin-tailwindcss` v4 rewrite (maturity conflicting); `oxlint-tailwindcss`; Stylelint for CSS files | High | Custom rule: classes must resolve to customer tokens |
| Component adherence (use `@acme/Button`, not `<button className=...>`) | AST checks (ts-morph, Babel, eslint `no-restricted-syntax`, custom rules) | High for known patterns | Core of `verify`. Allowlist of DS imports, flag raw interactive elements, check props against the manifest's JSON Schema (catches hallucinated props) |
| Type and prop validity | `tsc --noEmit` | Very high | Free and decisive |
| Visual regression | Playwright `toHaveScreenshot` (free), Chromatic (~5k free snapshots/mo, paid from ~$149–179/mo, conflicting), Percy, Argos | High for regressions, useless for "is it on-brand" | Needs baselines, so it fits our library, not arbitrary customer pages |
| "Looks on-brand" / visual hierarchy / taste | LLM-as-judge (vision model on screenshots + brand rubric) | **Low to medium** | Non-deterministic and needs calibration sets. Use only as an advisory score, never a gate |
| Screen-reader UX, content quality, real usability | Humans | — | Cannot be automated reliably |

**Bottom line.** A deterministic `verify` covers:
- lint/AST for token and component adherence
- `tsc`
- axe in a headless render
- reduced-motion and forced-colors smoke checks
- contrast math

This can credibly claim "no detectable violations of X rules". It cannot claim "accessible" or "on-brand" in an
absolute sense, so the marketing must say "verified against N automated checks". Over-claiming accessibility is a legal
and reputational risk.

---

## 4. Theming from a customer's brand

- **Inputs:**
  - DTCG JSON (canonical)
  - Tokens Studio export (DTCG by default)
  - Figma Variables (REST API, which needs Enterprise for the variables endpoints, **unverified for current plans**;
    or a plugin export)
  - Minimal mode: a logo color, a font and a radius, from which we generate the rest
- **Pipeline:** DTCG, then Style Dictionary v5 (or Terrazzo), then Tailwind v4 CSS.
  - The output is an `@theme { --color-primary: oklch(...) ... }` block plus `:root` / `[data-theme]` semantic
    variables.
  - Tailwind v4 is CSS-first, so the theme *is* a CSS file. Injecting it into shadcn registry items via `cssVars`/`css`
    is straightforward.
  - No official Style Dictionary to Tailwind v4 `@theme` formatter was found. Write a small custom format (about
    1–2 days).
- **Palette generation in OKLCH with contrast guarantees.**
  - Generate tonal ramps by varying L at fixed hue and gamut-mapped chroma.
  - Then solve for pairs: for each semantic foreground/background pair, binary-search L until the WCAG 2.x ratio is
    at least 4.5 (text) or 3 (UI).
  - Gamut-map to sRGB for contrast math. This guarantees contrast by construction, deterministically.
  - Tools for reference: apcach (OKLCH, WCAG/APCA), Huetone, Leonardo.
  - Caveat: OKLCH L is not perceptually uniform for contrast. Compute ratios, don't infer them from L.
- **Multi-brand patterns:**
  - Semantic token layer (`--color-action`, `--color-surface`) over a brand primitive layer.
  - Brand and mode switched by `[data-brand][data-theme]` selectors or the DTCG Resolver contexts.
  - Components reference only semantic tokens. That is exactly what makes per-customer theming a pure data
    transform.
- **Motion tokens:** DTCG has `duration` and `cubicBezier` types. Map them to Motion transitions and enforce a
  reduced-motion fallback per token.

---

## 5. Hosting and infrastructure (private registry + remote MCP)

- **Cloudflare Workers** is the best fit for a solo developer.
  - The $5/mo Paid plan includes 10M requests and 30M CPU-ms, then $0.30 per million requests [secondary: CF docs
    summary].
  - Agents SDK `McpAgent` plus `@cloudflare/workers-oauth-provider` (OAuth 2.1 provider) handle MCP transport and
    auth. Old versions had a PKCE bypass before 0.0.5, so pin current versions.
  - R2/KV for per-tenant generated registry JSON, D1 for tenants and keys.
  - With the stateless 2026-07-28 spec, Durable Objects become optional.
  - Expected infra cost: **under $50/mo until thousands of active users** (estimate, not measured).
- **Vercel** alternative: `mcp-handler` v2 in a Next.js route (`app/api/mcp/route.ts`), with Fluid compute. Choose it
  if the marketing site and dashboard are Next.js anyway. Costs scale with function invocations.
- **Auth per customer:**
  - Registry: shadcn-native bearer or API-key headers. Issue scoped, revocable, expiring keys per workspace, hashed at
    rest.
  - MCP: OAuth 2.1 for interactive clients (Claude, ChatGPT, Cursor) and a static API-key header fallback for CI and
    CLIs.
  - Buy the IdP (WorkOS AuthKit, Clerk, Stytch or Auth0). SSO/SAML via WorkOS when enterprise asks.
- **Security concerns:**
  - **Tool poisoning, shadowing and rug-pull.** OWASP MCP Top 10 lists tool poisoning as MCP03:2025. Clients rarely
    show full tool descriptions to users [secondary: arXiv 2512.06556, 2603.22489, CSA, Elastic].
    - As a *server* we're the trusted party, but customers' security teams will ask how we prevent it.
    - Answer: static, versioned tool descriptions (no dynamic text), published hashes, no customer-supplied text in
      tool descriptions, and sanitised customer free-text in returned content.
  - **Supply chain of registry code.** We serve source code that agents write into customer repos.
    - Needs: signed or hashed registry items, a changelog per item, pinned versions, no install-time scripts, and
      dependency allowlists in `registry:dependencies`.
    - A compromise of our registry is a compromise of every customer app. Use a hardened deploy pipeline with 2FA,
      protected branches and provenance.
  - **Tenant isolation:** token JSON and private components must never leak across tenants. Key every object by
    tenant and test it.
  - **Data handling:** don't log customer code sent to `verify`. If `verify` runs server-side, keep a retention
    policy; prefer running `verify` locally as a CLI.
- **SOC 2:** enterprise procurement will ask.
  - Typical first-year cost for a small startup is about $15k–$40k for Type I, with platform fees roughly
    $7.5k–$20k/yr plus auditor fees $10k–$50k [secondary, vendor-sourced, wide ranges].
  - **Defer until there is a qualified enterprise deal.** Before then, publish a security page, a trust FAQ, a
    sub-processor list and a DPA.
  - Architect so `verify` runs locally and the server holds only tokens and component source. That shrinks the audit
    scope.

---

## 6. Distribution channels inside agent ecosystems

| Channel | Requirements | Reach / notes |
|---|---|---|
| Official MCP Registry | `server.json`, namespace verification (GitHub/DNS), `remotes` for hosted | Metadata hub (~53k entries, still "preview"). Downstream directories sync from it, so **publish here first** |
| Glama | Auto-index / submit button. Paid boosts ~$49/mo | Largest by count (~110–125k) [secondary] |
| Smithery | — | Reportedly turned into a plain directory run by Arcade.dev after its proxy shut down 2026-10-31 (**unverified**) |
| PulseMCP | Picks up registry feeds. Manual submissions reportedly paused | ~20k servers [secondary] |
| mcp.so | Submit form | Large hobbyist directory |
| Claude Code plugin marketplaces | Git repo with marketplace manifest. Official Anthropic marketplace criteria unverified | Best install UX for Claude Code. Self-host our own marketplace repo day one |
| Claude connectors directory | Remote MCP + OAuth, review (**unverified** criteria) | High reach for Claude.ai users |
| Cursor Marketplace | `.cursor-plugin/plugin.json`, git repo, manual review | High-intent devs. **Team marketplaces** (Teams/Enterprise) allow org-wide required installs, which is the enterprise wedge |
| cursor.directory | Community submission | Rules + MCP listings |
| ChatGPT/Codex plugin directory | Remote MCP over HTTPS and/or skills, privacy policy, manual review, **no checkout/upgrade links** | Large reach. Monetise off-platform |
| shadcn registry directory | Public registry index (criteria **unverified**) | Strong for the OSS free tier and funnel. Paid private registry stays unlisted |
| v0 | "Open in v0" for registry items (**unverified** current mechanics) | Good demo channel |
| Vercel Marketplace | Integration partner program (requirements **unverified**) | Probably later stage. Not a near-term priority |
| npm / GitHub | Standard | The OSS library itself is the top of the funnel |

---

## Finish

### (1) Reference architecture

```
Customer inputs
  ├─ DTCG JSON / Tokens Studio / Figma Variables / "logo color + font" wizard
  └─ (optional) Code Connect mapping, brand rules text
        │
        ▼
Theme compiler (build-time, deterministic)
  ├─ DTCG parse + Resolver (brands, light/dark)
  ├─ OKLCH ramp generation + contrast solver (WCAG 2.x ≥ 4.5/3) → fails loudly
  ├─ Style Dictionary v5 custom format → Tailwind v4 @theme CSS + semantic vars
  └─ Motion tokens → Motion transition presets (+ reduced-motion fallbacks)
        │
        ▼
Component manifest (build-time, from OSS library source)
  ├─ react-docgen-typescript / ts-morph → props JSON Schema, variants, slots
  ├─ a11y contract, motion behaviour, token deps, do/don't examples
  └─ per-component Markdown (≤2–4k tokens)
        │
        ▼
Per-tenant artifact store (R2/KV, versioned, hashed)
  ├─ shadcn registry JSON (@tenant/*) with injected cssVars/css
  ├─ llms.txt + AGENTS.md / .cursor rules / SKILL.md snippets (generated)
  └─ verify rule pack (eslint config, token allowlist, component allowlist)
        │
        ▼
Edge API (Cloudflare Workers; Vercel alt)
  ├─ /r/{tenant}/{name}.json  — shadcn private registry (API key header)
  ├─ /mcp  — stateless MCP 2026-07-28; OAuth 2.1 (bought IdP) + API-key fallback
  │     tools: search_components, get_component, get_tokens, get_rules,
  │            install_command, verify_snippet (light), [preview via MCP Apps]
  └─ dashboard (tenants, keys, token upload, usage)
        │
        ▼
Customer side
  ├─ Agent (Claude Code / Cursor / Codex / Copilot) ← plugin bundles MCP config + skill + hook
  ├─ `npx <kit> verify` CLI (local, no code upload): tsc + eslint rules + AST adherence
  │     + Playwright render: axe, reduced-motion, forced-colors, contrast
  └─ CI GitHub Action running the same verify → PR comment / status check
```

### (2) Build vs buy (one developer; estimates are judgement, not measured)

| Component | Decision | Effort |
|---|---|---|
| Component manifest generator | Build (on react-docgen-typescript / ts-morph) | 3–5 days |
| Theme compiler (DTCG to Tailwind v4 `@theme`) | Build on Style Dictionary v5 (buy-ish: OSS) | 1 week |
| OKLCH palette + contrast solver | Build on culori/colorjs.io | 3–5 days |
| Figma variables import | Start with "export DTCG via Tokens Studio/plugin" docs. Native API import later | 0 days now, 1 week later |
| Private shadcn registry (multi-tenant) | Build (static JSON generation + auth Worker) | 1 week |
| Remote MCP server | Build on Cloudflare Agents SDK or mcp-handler | 1 week |
| MCP OAuth / user auth / SSO | **Buy** (WorkOS / Clerk / Stytch) + workers-oauth-provider | 3–5 days integration |
| API keys, tenants, dashboard | Build minimal (D1 + simple UI) | 1–2 weeks |
| Billing | **Buy** (Stripe / Lemon Squeezy / Polar) | 2–3 days |
| `verify` CLI: tsc + eslint (better-tailwindcss + custom rules) + AST adherence | Build on OSS | 2–3 weeks |
| `verify`: render + axe + reduced-motion + forced-colors | Build on Playwright + @axe-core/playwright | 1–2 weeks (rendering arbitrary generated pages is the hard part. Start with Storybook stories/components only) |
| Visual regression for own library | Buy-light: Playwright snapshots (free) or Chromatic | 2–3 days |
| LLM-as-judge brand score | Defer. Advisory-only experiment | 1–2 weeks if done |
| Agent-context generators (AGENTS.md, rules, SKILL.md, llms.txt) | Build (templates from manifest) | 3–5 days |
| Plugins (Claude Code, Cursor, Codex) | Build (thin packaging) | 2–4 days each incl. review back-and-forth |
| GitHub Action | Build | 2–3 days |
| Public eval harness (brand-adherence benchmark) | Build (extend Design System Bench approach) | 2–3 weeks |
| SOC 2 | Buy (Vanta/Drata/Secureframe + auditor) **later** | 2–3 months elapsed, $15–40k |

Rough total to a credible v1 (registry + MCP + local verify + one plugin): **about 10–14 weeks** for one developer, on
top of the existing library.

### (3) Technical moats vs commodity

**Will be commoditised (assume free within 12 months):**
- Serving component docs to agents over MCP. shadcn MCP, Storybook MCP and Figma MCP already do it free.
- Private registry hosting. shadcn supports auth natively, and GitHub private registries exist.
- DTCG to Tailwind token transforms (Style Dictionary, Terrazzo).
- Basic axe checks and Tailwind linting.
- AGENTS.md and rules generation.

**Defensible (in rough order of strength):**
1. **A component library designed for agent-verifiability.** Every component ships a machine-readable contract (props
   schema, a11y contract, motion/reduced-motion behaviour, token deps) and tests proving it. Competitors' libraries
   weren't built this way, and retrofitting is slow.
2. **The `verify` rule pack and its calibration data**, especially component-adherence AST rules plus prop validation
   against the manifest. It improves with every customer's false positives and negatives.
3. **A public, reproducible "design-system adherence + a11y" eval** that we publish and top. No standard benchmark
   exists yet, and owning the yardstick is a marketing moat.
4. **A contrast-guaranteed theme compiler** that turns a brand into a valid accessible theme in minutes. It's
   deterministic and demoable, but copyable over time.
5. **Distribution and workflow lock-in:** Cursor team marketplace "required" installs, CI checks in PRs, and
   per-tenant history.

Animation quality and taste are a soft moat: hard to copy well, but not a technical lock.

### (4) Top 10 technical risks and mitigations

| # | Risk | Mitigation |
|---|---|---|
| 1 | Platform absorption: shadcn, Storybook, Figma, Vercel/v0 or Cursor ship "theme + DS context for agents" free | Interoperate with all of them (output shadcn-compatible registries, read Code Connect). Compete on verify + eval + library quality, not transport |
| 2 | Agents ignore the context (Vercel: skills not invoked; DS Bench: ~25% drift) | Always-on compact AGENTS.md/rules index, plus a **verify hook/CI gate** that forces correction. Measure with our own eval |
| 3 | Over-claiming "accessible / on-brand" leads to legal or reputational exposure | Phrase as "passes N automated checks". Publish what isn't covered (~57% automated ceiling). Keep LLM judge advisory |
| 4 | Verifying arbitrary generated pages is hard (rendering needs app context, data, routing) | v1 verifies statically (AST/lint/tsc) on any code, and renders only components and stories. Page-level render checks are opt-in via the customer's Playwright |
| 5 | MCP spec churn (four revisions in about 18 months; stateless rewrite in 2026-07-28) | Use the official SDKs and thin adapters. Keep tools few and stable. Support version negotiation |
| 6 | OAuth/auth complexity and client incompatibilities | Buy the IdP. Support CIMD + DCR. Always offer an API-key header fallback. Test against Claude, Cursor, Codex and VS Code |
| 7 | Supply-chain compromise of the registry, injecting code into every customer repo | Signed/hashed items, provenance, 2FA, protected deploys, no install scripts, dependency allowlist, per-item changelog, version pinning |
| 8 | Tool poisoning concerns from customer security teams; tenant data leakage | Static, hash-published tool descriptions. Never echo tenant text into descriptions. Strict tenant keying with tests. Local-first verify (no code upload) |
| 9 | Token pipeline edge cases (Figma/Tokens Studio dialects, aliases, gamut, multi-brand) | DTCG 2025.10 as the only canonical input, with adapters at the edge. Contrast solver fails loudly. Golden-file tests per customer theme |
| 10 | Solo-dev operational load (on-call, SOC 2 asks, plugin reviews across 4+ marketplaces) | Serverless static-first design (registry is precomputed JSON). Prioritise 2 channels (Claude Code plugin + Cursor) plus the official MCP Registry. Defer SOC 2 until a paying enterprise needs it |

### (5) Key links

- MCP changelog (latest): https://modelcontextprotocol.io/specification/latest/changelog
- MCP 2026-07-28 release post: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- MCP Apps (SEP-1865): https://modelcontextprotocol.io/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp ·
  https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/ · https://github.com/modelcontextprotocol/ext-apps
- MCP Registry: https://modelcontextprotocol.io/registry/about · https://modelcontextprotocol.io/registry/remote-servers
- AAIF formation: https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation
- MCP auth 2025-11-25 summary: https://workos.com/blog/mcp-2025-11-25-spec-update
- Vercel "AGENTS.md outperforms skills": https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals
- Agent Skills standard coverage: https://the-decoder.com/anthropic-publishes-agent-skills-as-an-open-standard-for-ai-platforms/
- Cursor plugins: https://cursor.com/docs/plugins
- OpenAI plugin/app submission: https://developers.openai.com/apps-sdk/deploy/submission · https://developers.openai.com/codex/submit-plugins
- A2A in AAIF: https://aaif.io/blog/a2a-joins-aaif
- DTCG 2025.10: https://www.designtokens.org/tr/2025.10/ ·
  https://w3.org/community/design-tokens/2025/10/28/design-tokens-specification-reaches-first-stable-version/
- shadcn registry auth / namespaces / MCP: https://ui.shadcn.com/docs/registry/authentication ·
  https://ui.shadcn.com/docs/registry/namespace · https://ui.shadcn.com/docs/registry/mcp · https://ui.shadcn.com/directory
- Figma MCP: https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Dev-Mode-MCP-Server ·
  https://www.figma.com/blog/design-systems-ai-mcp/
- Storybook MCP and manifests: https://storybook.js.org/docs/ai/mcp/overview · https://storybook.js.org/docs/ai/manifests
- Design System Bench: https://21st.dev/benchmarks/design-system
- A11yn paper: https://arxiv.org/abs/2510.13914
- Library hallucinations: https://arxiv.org/abs/2509.22202
- MCP tool poisoning: https://arxiv.org/html/2512.06556v1 · https://www.elastic.co/security-labs/mcp-tools-attack-defense-recommendations
- Deque 57% coverage: https://www.deque.com/automated-accessibility-coverage-report/
- WCAG 3 contrast status: https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html
- OKLCH tools: https://evilmartians.com/chronicles/exploring-the-oklch-ecosystem-and-its-tools
- eslint-plugin-better-tailwindcss: https://npmjs.com/eslint-plugin-better-tailwindcss
- llms.txt usage study: https://ahrefs.com/blog/llmstxt-study/
- Cloudflare remote MCP: https://blog.cloudflare.com/remote-model-context-protocol-servers-mcp/ ·
  https://developers.cloudflare.com/workers/platform/pricing/
- Vercel MCP deploy: https://vercel.com/docs/mcp/deploy-mcp-servers-to-vercel
- MCP directory comparison: https://www.apideck.com/blog/mcp-server-directories
- Visual testing pricing: https://argos-ci.com/blog/visual-testing-pricing
- SOC 2 cost: https://drata.com/learn/soc-2/cost
- WebDev Arena: https://arena.ai/leaderboard/code/webdev
