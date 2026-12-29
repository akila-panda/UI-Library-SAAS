# Future signals: where agent-driven UI is heading (late 2026 to 2028)

Research date: 2026-12-09. Scope: direction of travel, not the current competitor or pricing landscape
(other reports cover that). Sources are linked inline and collected at the end.

**Confidence labels used below**
- **[Verified]**: read on a primary source (official spec, vendor blog, or docs).
- **[Secondary]**: reported by press or vendor-adjacent writers, not checked against a primary source.
- **[Speculative]**: my inference or forecast. Treat it as a hypothesis to test.

---

## 1. Generative and agent-rendered UI

### What has shipped

| Surface / protocol | Status (Dec 2026) | Component contract it expects |
|---|---|---|
| **MCP Apps** (`io.modelcontextprotocol/ui`) | First official MCP extension, stable since the 2026-01-26 spec. Rolled into the **MCP 2026-07-28** release as a stable extension, alongside Tasks (beta). Supported by Claude and ChatGPT. Next spec revisions are planned for 2027-03-30 and 2027-09-28. [Verified] | HTML in a **sandboxed iframe**, declared as a UI resource linked to a tool, with a two-way postMessage bridge to the host. Any React bundle works, so this is open-ended UI with low host control. |
| **OpenAI Apps SDK / ChatGPT apps** | OpenAI now says to build on the **MCP Apps standard first** and use `window.openai` only for capabilities the standard lacks. Ships `@openai/apps-sdk-ui` (Tailwind, CSS-variable tokens, accessible components). [Verified] | Display modes: inline card, inline carousel, fullscreen, picture-in-picture. Use **system colors and the system font** for text, keep cards self-contained, and do not imply OpenAI endorsement. Host chrome wins over brand chrome. |
| **Google A2UI** | **1.0 released 2026-11-11** (the GitHub README still listed v0.9.1 when checked). Renderers for React, Angular, Lit, Flutter and SwiftUI, with Compose coming. Adopters include Atlassian (Jira), Alation, Bloomberg, ByteDance (Lynx) and Gemini. [Verified via Google's blog, adopters as stated there] | **Declarative JSON and a client-side catalog** of pre-approved components. The agent can only place registered components, in a flat list with ID references. 1.0 adds bidirectional function calls, mixing several catalogs on one surface, and **accessibility in the protocol**. Google's own words: "Agents use your design system and nothing else." |
| **AG-UI** (CopilotKit) | The transport and event protocol between an agent and an app. It is *not* a UI spec. It carries A2UI, Open-JSON-UI and MCP Apps. AWS Bedrock AgentCore can proxy it. [Secondary, mostly CopilotKit sources] | An event stream: messages, tool calls, state deltas. CopilotKit's taxonomy splits generative UI into **controlled** (pre-built components), **declarative** (A2UI and JSON specs) and **open-ended** (MCP Apps iframes). |
| **Vercel json-render** | Launched January 2026, about 13k GitHub stars, a **shadcn preset with 36 components**, and patch, merge and diff edit modes. LangChain documents it for React, Vue, Svelte and Angular. [Secondary: InfoQ, New Stack, LangChain docs] | A **Zod-typed component catalog** plus allowed actions. The LLM emits a JSON tree limited to that catalog. |
| **Thesys C1 / OpenUI** | Generative UI API (April 2025). OpenUI launched March 2026 and Agent Builder in February 2026. Only a $4M seed round is visible. [Secondary] | Hosted model output rendered by their SDK. A proprietary contract. |
| **Claude artifacts / MCP Apps in Claude** | Claude renders MCP Apps (Claude changelog for 2026-07-28). [Verified] | Same as MCP Apps. |

### Direction of travel
- **Convergence on two contracts.** (a) A **typed, declarative component catalog** (A2UI, json-render, Open-JSON-UI), where the host owns rendering and brand. (b) A **sandboxed iframe app** (MCP Apps), where the server owns rendering. Every major vendor now backs at least one of these. Proprietary formats (Thesys, `window.openai`) are being demoted to extensions. [Verified trend, Speculative on the end state]
- **The catalog is the new design system.** In the declarative model, the agent never writes JSX. It picks from *your* registered components. Whoever supplies a good, typed, accessible, token-themed catalog owns the rendering quality. This fits our positioning directly. [Speculative but well supported]
- **Components will increasingly be rendered by agents at runtime**, but alongside coded apps, not instead of them. Gartner forecasts that by 2028 about a third of user experiences will shift from native apps to "agentic front ends" (an analyst forecast, not measured). Rauch (Vercel) expects "glimpses" of generative UI in 2026 and talks about ephemeral, generated-on-demand apps. [Secondary or forecast]

**What a component needs to work in these surfaces** (synthesis, a checklist for us):
1. A machine-readable schema for props and events (Zod or JSON Schema), plus a short natural-language description for the LLM.
2. Serialisable props: no function props in the declarative path, actions referenced by name.
3. Works with **no global CSS**: self-contained styles or CSS variables, so it can run inside a sandboxed iframe (MCP Apps) or under host theming (A2UI, ChatGPT system colors).
4. **Host theme adoption**: light/dark from the host, the system font, and a way for host tokens to override brand tokens.
5. Streaming-friendly: renders a skeleton or partial state while props arrive, and stays stable across incremental patches.
6. Accessible by default, with reduced motion respected *inside* the iframe. A2UI now carries accessibility in the protocol.
7. Small bundle and no network side effects (sandbox CSP).

## 2. Agents as users of interfaces

**Evidence that the accessibility tree is the agent's view of the page:**
- **Anthropic, Claude browser use tool (stable, API docs):** "Claude works with the page both through its structure (the accessibility tree, elements, forms, and tabs) and through screenshots". The `read_page` action returns "the page's accessibility tree as text" with element refs. The docs also say to prefer refs where the page has a usable accessibility tree, because refs survive layout shifts. [Verified]
- **OpenAI publisher FAQ (written for Atlas):** "Making your website more accessible helps ChatGPT Agent in Atlas understand it better," and Atlas uses ARIA labels and roles. [Verified when published] **Atlas itself was shut down on 2026-08-09**, and its agent browsing moved into the ChatGPT desktop app and Chrome extension. [Verified: OpenAI help center, TechCrunch] Competing reports say OpenAI's computer-use agent leans mostly on screenshots. [Secondary] Conclusion: vendors use a **hybrid of the accessibility tree, the DOM and vision**, and the accessibility tree is the cheap, reliable path.
- **Known failure mode:** Claude in Chrome bug reports say content in **shadow DOM** cannot be read. [Secondary, issue tracker] This argues against shadow-DOM component architectures for agent-operable UI.
- **Critique worth knowing:** Adrian Roselli warns that vendor "add ARIA" guidance invites ARIA stuffing, and that bad ARIA is worse than none. Our message must be "correct semantics", not "more ARIA".
- **Gemini in Chrome "auto browse"** is in US preview for AI Pro and Ultra subscribers on desktop. It asks for confirmation before browsing, and the user can take over. Google does not document how it perceives pages. [Verified on status, unknown on mechanism]

**WebMCP (`navigator.modelContext`)**: Chrome's Intent to Experiment was approved 2026-05-18. Origin trial runs **M149 to M156**, with shipping **targeted at M157** (desktop). Incubated in the W3C Web Machine Learning CG; TAG review still pending. It has an imperative API (tools as thin wrappers over existing UI code) and a **declarative API that adds attributes to existing form elements**, plus a DevTools domain that lists and invokes tools and logs agent calls. Prompt injection is flagged as an open concern. [Verified via blink-dev] Implication: by around mid-2027, forms and components could carry agent tool metadata natively. **A component library that emits correct WebMCP declarative attributes would be early.** [Speculative on timing; the M157 ship date is a target, not a release]

**llms.txt / NLWeb**: Karpathy's 2025 "Software 3.0" talk argued for building for agents as a third consumer next to humans and programs, including LLM-readable docs. [Secondary on exact wording] llms.txt is common in developer documentation (OpenAI's Apps SDK publishes `llms-full.txt`). I found **no evidence of momentum for Microsoft's NLWeb in 2026**. Treat it as stalled or unverified.

**Bottom line:** "accessible component = agent-operable component" is **supported by primary vendor docs** (Anthropic explicitly, OpenAI explicitly for Atlas), with caveats: vision fallback exists, and WebMCP may later add a parallel semantic layer.

## 3. Design-side agents and machine-readable design systems

- **DTCG Design Tokens spec 2025.10** is the first stable version (Format and Resolver modules), published 2025-10-28. It is a Community Group report, not a W3C Standard. [Verified] Tokens in DTCG JSON are now the safe interchange format.
- **Figma**: the remote MCP server plus **Code Connect** feeds agents a mapping from Figma components to code components (Figma reports a 19.6% lower median task time and fewer tokens). **Config 2026**: the Figma Agent is generally available, Code layers are in open beta, there are **20 new MCP integrations**, library **guidelines for agents** (open beta), **Specs**, a markdown design-language doc for people and agents that can be sent to coding agents over MCP (open beta), Code Sources (closed beta), and motion and shaders exportable to coding agents over MCP. [Verified via Figma's recap and help pages; TechCrunch dates the agent-feature piece 2026-10-14, while Figma's recap is earlier, so the timing is uncertain]
- **Gartner (February 2026 abstract)**: AI design-to-code accurately translates UI designs into front-end code, and Gartner recommends workflows that preserve design intent. [Secondary, abstract only]
- **Direction**: design systems are becoming **agent context packages**: tokens (DTCG), component metadata (Code Connect), written guidelines (Figma Specs and guidelines) and motion specs, all served over MCP. Figma is positioning itself as the source of truth for "design language for agents". **That overlaps our "design system your AI agents follow" pitch, so differentiate on code-side enforcement (verify), not on authoring.** [Speculative, strategic]
- **Autonomous UI review and QA agents**: no dominant player found. Browser-use tools (Claude, Playwright MCP, Cloudflare's accessibility-tree endpoint) make "agent runs the UI and audits it" cheap to build. [Verified that the building blocks exist; Speculative on the market gap]

## 4. Coding agents roadmap and governance

- **Agent Skills (SKILL.md)**: Anthropic published the standard in December 2025 and later **donated it to the Agentic AI Foundation**. Anthropic says **70+ platforms** have integrated it, including ChatGPT, Cursor, GitHub Copilot and VS Code. Codex added Skills in late December 2025. Copilot reads `.github/skills`, `.claude/skills` and `.agents/skills`. [Verified for Anthropic's claim; exact paths are Secondary]
- **Plugins and marketplaces**: Claude Code marketplaces come from git, a URL or a local path, and **enterprise admins push them by managed settings or MDM**. The claude.ai admin console has Inventory, Marketplaces, Organization skills, Requests and Policy tabs. [Verified] One commentator notes there is no plugin binary signing in 2026. [Secondary, opinion]
- **MCP 2026-07-28**: stateless core, a versioned extensions framework, **Enterprise-Managed Authorization (servers provisioned through the IdP on first login)** and OAuth client credentials. [Verified] This makes "private registry served via MCP to every developer's agent" an IT-provisionable product rather than a per-developer setup.
- **Long-horizon and background agents**: Sequoia's AI Ascent 2026 keynote ("This is AGI") framed long-horizon agents working for hours or days, with humans shifting to assigning goals and supervising outcomes. [Secondary summaries] A Network World report on Gartner's 2027 trends says coding agents will generate 20% of public commits by late 2026. [Secondary]
- **Governance**: Gartner's 2027+ strategic predictions (2026-09-15) focus on agent sprawl, **risk-based governance, automated registries for business-built apps and agents**, and accountability for autonomous decisions. [Secondary press coverage; the press release returned 403] Gartner (April 2026) warns that vendors who bolt AI onto legacy apps face up to 80% margin compression by 2030. [Secondary]
- **Implication**: when agents write most UI code unsupervised, the scarce thing is **evidence that the output conforms** (tokens used, accessibility passes, motion policy, approved components). That is policy-as-code for UI, and the natural place for `verify`. [Speculative, strong fit]

## 5. Agent commerce (selling dev tools to agents)

- **Stripe Machine Payments Protocol (MPP)**, co-authored with Tempo: an agent requests a resource (an API, **an MCP server**, any HTTP endpoint), receives a payment challenge, pays, and gets the resource. Supports sub-cent session billing (minimum settlement 0.01 USDC), Shared Payment Tokens for cards, and **x402 alongside MPP**. Browserbase is an early adopter (pay per browser session). [Verified on Stripe docs]
- **x402** (Coinbase-originated, HTTP 402) runs on Base USDC. Vercel shipped `x402-mcp` for the AI SDK. [Secondary, WorkOS comparison]
- **Realism check [Speculative]**: autonomous agents buying B2B design-system subscriptions is **not** a 2027 revenue channel. Enterprises will buy through IdP-provisioned MCP and normal contracts. Pay-per-call is plausible for a **public `verify` endpoint** (for example, a per-run audit for indie developers' agents) and is a cheap experiment.

## 6. Credible predictions (as stated, with confidence)

| Source | Claim | Confidence |
|---|---|---|
| Gartner (Aug 2025) | 40% of enterprise apps will have task-specific agents by end of 2026; by 2028 a third of user experiences shift to agentic front ends | Analyst forecast |
| Gartner (Jan 2026) | 60% of brands will use agentic AI for one-to-one interactions by 2028 | Headline only |
| Gartner (Sep 2026) | Agent sprawl strains institutions; need registries and governance | Secondary coverage |
| Karpathy (Jun 2025) | LLMs are a new primary consumer of digital information, so build for agents | Secondary transcript |
| Rauch / Vercel (Jan 2026) | Generative UI "very close", plugging AI into the rendering layer; ephemeral apps | Secondary interview |
| Sequoia AI Ascent (Apr 2026) | Long-horizon agents; humans supervise outcomes | Secondary summaries |
| Google A2UI 1.0 (Nov 2026) | "Agents use your design system and nothing else" | Verified vendor claim |

## 7. Personalised, adaptive, multimodal UI

- Declarative generative UI (A2UI, json-render) is *per-request* UI by construction, so personalisation is native. The open question is who enforces brand and accessibility when every screen is unique. Answer: the **catalog plus a verifier**. [Speculative]
- **Reduced motion inside agent surfaces**: MCP Apps run in iframes. `prefers-reduced-motion` media queries do apply inside iframes (they follow the user agent), but host-level settings (for example a chat app's own "reduce motion" toggle) are **not** carried over the bridge in any spec I found. [Speculative or unverified gap] There is an opening to propose a host-context field (theme, density, motion) and support it first.
- **Voice and multimodal**: A2UI renders natively on SwiftUI and Compose. Components need non-visual equivalents (accessible names, announcements) that voice agents can read. This is the same accessibility-tree argument. [Speculative]
- **On-device models**: WebMCP explicitly mentions the Prompt API with on-device models as a caller of page tools. [Verified, blink-dev] Low-latency local agents operating pages raises the value of correct semantics again.

---

## Conclusions

### (1) Ten trends ranked by impact on us x certainty

| # | Trend | Impact | Certainty | Timeline | Evidence |
|---|---|---|---|---|---|
| 1 | **Catalog-based generative UI**: agents place only registered, typed components (A2UI 1.0, json-render, Open-JSON-UI) | Very high | High | Now to 2027 | [A2UI 1.0](https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/), [json-render](https://github.com/vercel-labs/json-render) |
| 2 | **MCP Apps as the cross-host UI container** (Claude and ChatGPT; OpenAI says MCP Apps first) | High | High | Now | [MCP Apps](https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/), [OpenAI UI guidelines](https://developers.openai.com/apps-sdk/concepts/ui-guidelines), [MCP 2026-07-28](https://blog.modelcontextprotocol.io/posts/2026-07-28/) |
| 3 | **Accessibility tree = agent interface**: browser agents read accessibility trees and refs | High | Med-high | Now | [Claude browser use tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool), [OpenAI publisher FAQ](https://help.openai.com/en/articles/12627856-publishers-and-developers-faq) |
| 4 | **Governance of agent-written code**: registries, policy, audit; enterprise MCP auth via the IdP | High | Med-high | 2027 | [MCP 2026-07-28 / EMA](https://claude.com/blog/bringing-mcp-2026-07-28-to-claude), [Claude plugin admin](https://code.claude.com/docs/en/plugins/org), Gartner 2027 predictions |
| 5 | **Design systems as agent context**: DTCG tokens, Code Connect, Figma Specs and guidelines over MCP | High (competitive threat) | High | Now | [DTCG 2025.10](https://www.designtokens.org/tr/2025.10/), [Figma Config 2026](https://www.figma.com/blog/config-2026-recap/), [Code Connect in MCP](https://figma.com/blog/the-benefits-of-code-connect-in-mcp) |
| 6 | **Skills and plugins as the distribution channel into coding agents** (SKILL.md in 70+ platforms) | Med-high | High | Now | [Anthropic: Agent Skills to AAIF](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation) |
| 7 | **WebMCP**: pages expose tools and declarative form attributes to in-browser agents | Medium | Medium (origin trial, TAG pending) | 2027 | [blink-dev intent](https://groups.google.com/a/chromium.org/g/blink-dev/c/gmYffo5WOE8) |
| 8 | **Long-horizon background agents** ship UI with little human review, so verification and evidence matter | Medium-high | Medium | 2027 | Sequoia AI Ascent 2026 (secondary), Gartner coverage |
| 9 | **Agentic front ends replace some app UIs** (a third of UX by 2028) | High if true | Low-med (forecast) | 2028+ | [Gartner, Aug 2025](https://gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025) |
| 10 | **Machine payments** (MPP, x402) for pay-per-call tools | Low-med | Medium | 2027 to 2028+ | [Stripe machine payments](https://docs.stripe.com/payments/machine), [Stripe MPP blog](https://stripe.com/blog/machine-payments-protocol) |

### (2) Bets to make now

| # | Bet | Effort | Why it gives first-mover advantage |
|---|---|---|---|
| 1 | **Publish an A2UI catalog and a json-render catalog of our components** (typed schemas, descriptions, action names, token-themed). Ship an "A2UI React renderer theme" that maps the catalog to our components. | M | A2UI's pitch is literally "agents use your design system". Almost no third-party branded and animated catalogs exist yet. Be the reference "premium catalog" for the React renderer. |
| 2 | **MCP Apps-ready component kit**: components that run inside a sandboxed iframe, adopt host theme (light/dark, system font), stream partial props, and honour reduced motion. Include a starter template for "MCP server + UI resource". | M | Claude and ChatGPT both render MCP Apps. Builders need good-looking, accessible widgets that look native in the host. Nobody owns "shadcn for MCP Apps" yet [Speculative on the gap]. |
| 3 | **Agent-operability test and certification** (`verify --agent`): drive each component with a real browser-use agent (Claude browser use tool or Playwright MCP) through the accessibility tree only, and score it. Publish a public badge and per-component reports. | M-L | It turns our accessibility strength into the language buyers will care about ("agents can operate it"), backed by Anthropic and OpenAI docs. Hard to copy quickly, because it needs a test corpus and history. |
| 4 | **`verify` as policy-as-code for agent-written UI**: token use, approved components only, accessibility checks, motion policy. Run it in CI, as an MCP tool and as a Claude Code / Codex hook. Emit a signed JSON attestation per PR for audit. | L | Governance and audit of agent output is the 2027 enterprise theme (MCP enterprise auth, plugin admin policy, Gartner registries). Figma owns authoring context; nobody owns **code-side proof**. |
| 5 | **Distribute as an Agent Skill plus a plugin plus a private MCP server** that works with Enterprise-Managed Authorization (provisioned via the IdP on first login). | S-M | SKILL.md is cross-vendor (70+ platforms), and EMA makes IT-level rollout possible. Being in the org marketplace early creates switching costs. |
| 6 | **DTCG-native token pipeline and Figma bridge**: import DTCG 2025.10 tokens and Figma Specs or guidelines, generate the private themed registry, map components via Code Connect. | M | Rides the Figma MCP wave instead of fighting it: "Figma tells agents what; we make them do it and prove it." |
| 7 | **WebMCP declarative attributes in form and action components** (behind a flag), with a demo on the Chrome origin trial. | S | Origin trial runs to M156 with shipping targeted at M157. A component library that makes forms agent-callable by default would be one of the first [Speculative on uptake]. |
| 8 | **Host-context motion and accessibility proposal**: open a SEP or discussion for MCP Apps and A2UI to pass reduced-motion, contrast and density preferences, and implement it first in our kit. | S | Low cost, and it puts our name in the spec conversation as the accessibility-and-motion authority. Standards credibility compounds. |

Optional experiment (S): a **public pay-per-run `verify` endpoint** via Stripe MPP or x402 for indie developers' agents. It is a learning bet, not a revenue bet.

### (3) Becoming commodity soon (don't invest)
- **Generic shadcn-style primitives** (buttons, inputs, dialogs): models generate them well, and json-render ships a shadcn preset.
- **"Chat UI" kits** (message lists, prompt boxes, tool-call cards): Vercel AI Elements, assistant-ui, CopilotKit, OpenAI's apps-sdk-ui and others cover them.
- **Plain "MCP server that returns component source code"**: shadcn's registry plus MCP already does this, and Figma does it for design context.
- **Proprietary generative-UI formats**: the market is converging on A2UI, MCP Apps and json-render. Support those rather than inventing a fourth.
- **Token format converters**: DTCG is stable and Style Dictionary-class tools cover it.
- **llms.txt and docs-for-agents**: necessary hygiene, not differentiation.

### (4) Signals to watch quarterly
1. MCP spec releases (2027-03-30, 2027-09-28): changes to the MCP Apps extension, host-context fields, a component catalog extension.
2. A2UI: React renderer adoption, catalog marketplace or registry announcements, third-party catalogs in Gemini.
3. ChatGPT and Claude app directories: number of MCP Apps, and whether hosts allow brand theming or force system styles.
4. Chrome WebMCP: whether it ships at M157, TAG review outcome, Safari and Firefox positions.
5. Browser agents (ChatGPT desktop, Claude in Chrome, Gemini auto browse): any published guidance on semantics, ARIA or WebMCP.
6. Figma: GA of Specs, guidelines and Code Sources; any "verify" or "lint code against design system" feature (direct threat).
7. Vercel: json-render 1.0, AI Elements, v0 using customer design-system catalogs.
8. Enterprise governance: Gartner or Forrester notes on agent-code governance; plugin signing; managed-registry features in Claude, Copilot and Cursor admin.
9. MPP and x402 adoption by developer-tool APIs (watch whether any MCP servers charge per call).
10. Competitors adding "agent-operable" or "AI-ready" claims to component libraries.

### (5) Key links
- MCP Apps launch: https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/
- MCP Apps SEP-1865: https://modelcontextprotocol.io/community/seps/1865-mcp-apps-interactive-user-interfaces-for-mcp
- MCP 2026-07-28 release: https://blog.modelcontextprotocol.io/posts/2026-07-28/
- Claude and MCP 2026-07-28: https://claude.com/blog/bringing-mcp-2026-07-28-to-claude
- OpenAI Apps SDK UI guidelines: https://developers.openai.com/apps-sdk/concepts/ui-guidelines
- OpenAI ChatGPT UI build guide: https://developers.openai.com/apps-sdk/build/chatgpt-ui
- A2UI 1.0: https://developers.googleblog.com/en/a2ui-10-build-delightful-fast-reliable-agentic-experiences/
- A2UI repo: https://github.com/google/A2UI
- AG-UI and A2UI explained (CopilotKit): https://copilotkit.ai/blog/ag-ui-and-a2ui-explained-how-the-emerging-agentic-stack-fits-together
- CopilotKit generative UI patterns: https://github.com/CopilotKit/generative-ui
- json-render: https://github.com/vercel-labs/json-render and https://www.infoq.com/news/2026/03/vercel-json-render
- Rauch on generative UI: https://thenewstack.io/vercels-json-render-a-step-toward-generative-ui/ and https://sequoiacap.com/podcast/training-data-guillermo-rauch
- Claude browser use tool: https://platform.claude.com/docs/en/agents-and-tools/tool-use/browser-use-tool
- OpenAI publisher FAQ (ARIA): https://help.openai.com/en/articles/12627856-publishers-and-developers-faq
- Atlas shutdown: https://help.openai.com/en/articles/20001371-evolving-atlas-into-chatgpt-for-browser-based-agentic-work and https://techcrunch.com/2026/07/09/openai-is-shutting-down-atlas-but-its-ai-browser-ambitions-are-still-growing/
- Roselli critique: https://adrianroselli.com/2025/10/openai-aria-and-seo-making-the-web-worse.html
- WebMCP intent: https://groups.google.com/a/chromium.org/g/blink-dev/c/gmYffo5WOE8
- Gemini in Chrome auto browse: https://support.google.com/chrome/answer/16821166
- DTCG 2025.10: https://www.designtokens.org/tr/2025.10/
- Figma Config 2026 recap: https://www.figma.com/blog/config-2026-recap/
- Figma agent features (TechCrunch): https://techcrunch.com/2026/10/14/figma-announces-new-features-to-define-how-agents-work-on-its-platform/
- Code Connect in MCP: https://figma.com/blog/the-benefits-of-code-connect-in-mcp
- Agent Skills to AAIF: https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation
- Claude Code org plugins: https://code.claude.com/docs/en/plugins/org
- Stripe machine payments: https://docs.stripe.com/payments/machine
- x402 vs MPP (WorkOS): https://workos.com/blog/x402-vs-stripe-mpp-how-to-choose-payment-infrastructure-for-ai-agents-and-mcp-tools-in-2026
- Gartner agents 2026/2028: https://gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025
- Gartner 2027+ predictions: https://www.gartner.com/en/newsroom/press-releases/2026-09-15-gartner-unveils-top-strategic-predictions-for-2027-and-beyond
- Gartner bolt-on AI margin warning: https://www.gartner.com/en/newsroom/press-releases/2026-04-02-gartner-expects-most-enterprises-to-abandon-assistive-ai-for-outcome-focused-workflow-by-2028
- Karpathy Software 3.0: https://www.latent.space/p/s3
- Sequoia AI Ascent 2026: https://www.sequoiacap.com/article/ai-ascent-2026

### Gaps and unverified items
- The full Gartner 2027+ press release returned 403. The figures come from press coverage, and outlets disagree on the agent-count prediction.
- The AG-UI and json-render adoption figures come mainly from vendor or press sources.
- How Gemini auto browse and the ChatGPT desktop agent perceive pages is undocumented.
- NLWeb's 2026 status: no evidence found.
- Sequoia's keynote content comes from third-party summaries.
- Whether MCP Apps hosts pass motion or accessibility preferences to iframes: not found in the specs I checked. Verify against the ext-apps spec before proposing a SEP.
