# Market sizing and investor view: "The design system your AI agents follow"

Research date: 2026-12-09. Method: web search plus page reads. Most private-company revenue figures are press reports or third-party estimates (Sacra, CB Insights, Tracxn), not audited numbers. Anything I could not trace to a primary or reputable secondary source is marked **unverified**. Vendor-funded research (Sonar, GitClear, AudioEye, zeroheight, Figma) is labelled as such, because each vendor benefits from the problem it reports.

---

## 0. Summary

- **Money is flowing to coding agents, and quickly.** Menlo Ventures puts 2026 enterprise spend on AI coding apps at **$34.0B, up 7.7x year on year**. Claude Code and Codex together hold 70% of it. Cursor's ARR is reported at about $2B (Feb 2026), and Lovable passed $400M ARR (Feb 2026).
- **Investors now fund the "verification layer" as its own category.** Examples: CodeRabbit ($60M Series B at $550M, Sep 2025, then a reported $143M), Greptile ($25M Series A), Cursor's acquisition of Graphite (Dec 2025), and Menlo's 2026 report naming review and maintenance tools as a growing area.
- **The UI-specific version of that layer has no clear owner.** That means design-system conformance, brand tokens and accessibility for agent-generated front-end code. Figma (MCP plus Code Connect) and shadcn (registry plus MCP, private registries) supply the plumbing, but neither sells verification. zeroheight's 2026 data shows teams are dissatisfied with AI design generation (net satisfaction of -53).
- **Accessibility pressure on demand is real but moving slower than the headlines suggest.** US federal website ADA suits were 3,117 in 2025 (+27%). The EAA has applied since June 2025, but enforcement has been soft, with first fines of €800–€1,000. DOJ pushed the Title II deadline back to April 2026 → April 2027/2028.
- **The main warning for the business model is Tailwind Labs.** AI cut its docs traffic by about 40% and its revenue by almost 80%, and it laid off 75% of its engineers in January 2026. Selling components to humans is getting weaker. Selling governance to companies whose agents write the UI is the opening.
- **Base-case sizing (method in section 2):** TAM ≈ **$660M/yr**, SAM ≈ **$110M/yr**, 3–5 year SOM ≈ **$3.4M ARR**.

---

## 1. Key numbers

### 1a. AI coding market and the main products

| Metric | Value | Date | Source | Confidence |
|---|---|---|---|---|
| Enterprise AI coding app spend | $34.0B (7.7x YoY); Claude Code + Codex = $24.0B (70%); everyone else grew 2.9x to $10.1B; AI-native vendors take 96% | Nov 2026 report | [Menlo Ventures, 2026: The State of Enterprise AI](https://menlovc.com/perspective/2026-the-state-of-enterprise-ai/) | Menlo is an Anthropic investor. ~400-respondent survey plus bottom-up model |
| Total enterprise AI deployment spend | $176.8B (5.4x YoY) | Sep 2026 | Same | As above |
| Enterprise AI coding spend (prior year) | ~$4.0B, up from $550M in 2024. Total enterprise genAI spend was $37B | Dec 2025 | [Menlo 2025 State of GenAI in the Enterprise](https://menlovc.com/perspective/2025-the-state-of-generative-ai-in-the-enterprise/), [SaaStr summary](https://www.saastr.com/55-of-all-departmental-ai-spend-is-now-on-coding-and-its-not-slowing-down) | Methodologies differ between years |
| Cursor (Anysphere) ARR | $1B (Nov 2025), $2B (Feb 2026); Sacra estimates ~$4B (May 2026) | 2025–26 | [The Next Web](https://thenextweb.com/news/cursor-anysphere-2-billion-funding-50-billion-valuation-ai-coding), [Sacra](https://sacra.com/c/cursor) | Press reports. Sacra is an estimate |
| Cursor valuation | $9.9B (Jun 2025), $29.3B ($2.3B round, Nov 2025), ~$50B (2026, reported) | 2025–26 | [TechCrunch](https://techcrunch.com/?p=3015707), [Outlook Business](https://www.outlookbusiness.com/deeptech/artificial-intelligence/ai-coding-start-up-anysphere-raises-23-billion-soaring-to-293-billion-valuation), [Dealroom](https://app.dealroom.co/news/note/cursor-hits-50b-valuation-in-quick-re-raise) | Final $50B terms **unverified**. A Sacra listing of "acquired by SpaceX" is **unverified** |
| Claude Code run-rate | ~$1B (Nov 2025), >$2.5B (Feb 2026, Anthropic) | 2025–26 | [Simon Willison quoting Anthropic](https://simonwillison.net/2026/Feb/12/anthropic/), [Constellation](https://www.constellationr.com/insights/news/anthropics-claude-code-revenue-doubled-jan-1) | Figures of ~$8B (May 2026) and higher are **unverified** |
| GitHub Copilot paid subscribers | 4.7M (+75% YoY) | Jan 2026 (Microsoft earnings) | [iTWire](https://itwire.com/business-it-news/enterprise-solutions/github-copilot-booms-smashing-4-7-million-subscriber-milestone.html) | No revenue disclosed |
| OpenAI Codex weekly developers | 3M+ (early Apr 2026), 4M+ (21 Apr 2026) | 2026 | [Digital Applied](https://www.digitalapplied.com/blog/openai-codex-4m-weekly-developers-growth-data) | Later 7–8M claims are **unverified** |
| Lovable ARR / funding | >$400M ARR (Feb 2026, confirmed to TechCrunch). $330M Series B at $6.6B (Dec 2025, CapitalG and Menlo Anthology) | 2025–26 | [TechCrunch](https://techcrunch.com/2025/12/18/vibe-coding-startup-lovable-raises-330m-at-a-6-6b-valuation/) | $600M ARR claim is **unverified** |
| Replit | ~$525M annualised (Apr 2026, Sacra est.). $400M Series D at $9B (Mar 2026, Georgian) | 2026 | [Sacra](https://sacra.com/research/replit-passes-500m-year/), [TechCrunch](https://techcrunch.com/2026/03/11/replit-snags-9b-valuation-6-months-after-hitting-3b) | ARR is an estimate |
| Bolt.new ARR | ~$40M (Mar 2025) | 2025 | [Sacra](https://sacra.com) | No 2026 figure found (**unverified**) |
| Vercel (v0) | $300M Series F at $9.3B (Sep 2025). v0 revenue not disclosed | 2025 | [Business Wire](https://www.businesswire.com/news/home/20250930898216/en/Vercel-Closes-Series-F-at-$9.3B-Valuation-to-Scale-the-AI-Cloud) | A "$42M v0 ARR" figure is **unverified** |

### 1b. Adoption and the problem: quality, trust, consistency

| Metric | Value | Source | Notes |
|---|---|---|---|
| Developers who distrust AI output accuracy | 46% (up from 31%). Trust in accuracy fell to 29% (from 40%) | [Stack Overflow 2025 Survey](https://stackoverflow.blog/2025/12/29/developers-remain-willing-but-reluctant-to-use-ai-the-2025-developer-survey-results-are-here/), [InfoWorld](https://www.infoworld.com/article/4031673/) | 49k+ respondents. Coverage gives the "almost right" frustration as 45% or 66% |
| Don't fully trust AI code is correct, versus always verify it | 96% don't fully trust; only 48% always check before committing | [Sonar State of Code 2026](https://www.sonarsource.com/company/press-releases/sonar-data-reveals-critical-verification-gap-in-ai-coding/), [The Register](https://www.theregister.com/2026/01/09/devs_ai_code/) | Vendor research. 1,100+ developers |
| AI use at work | 90% use AI (+14 pts). 65% rely heavily. ~30% have little or no trust in AI code. AI raises throughput and also instability | [DORA 2025](https://dora.dev/dora-report-2025/), [Google blog](https://blog.google/technology/developers/dora-report-2025/) | ~5,000 respondents |
| Coding-agent usage | 90% of professional devs use AI coding agents at least weekly, 68% daily (May–Jul 2026) | [JetBrains Research](https://blog.jetbrains.com/research/2026/08/18/ai-coding-agent-adoption-2026) | Survey waves aren't directly comparable |
| Code duplication | 8x rise in duplicated 5+ line blocks in 2024. "Copy/paste" exceeded "moved" code for the first time | [GitClear 2025](https://www.gitclear.com/ai_assistant_code_quality_2025_research), [DevClass](https://www.devclass.com/ai-ml/2025/02/20/ai-is-eroding-code-quality-states-new-in-depth-report/1626250) | Vendor research |
| AI in design systems | 82% of DS teams use AI. Design generation is the biggest miss (net satisfaction -53). Half report "shadow AI" bypassing the DS. 67% call AI overhyped | [zeroheight State of AI in Design Systems 2026](https://zeroheight.com/resources/state-of-ai-in-design-systems/) | n=123. A webinar page gives different figures |
| Design-system adoption | 72–79% of respondents have a dedicated DS team. Only 7% report full adoption across all teams (2026) | [zeroheight DS Report 2025 PDF](https://othr.zeroheight.com/hubfs/zeroheight%20-%20Design%20System%20Report%202025%20-%20release%20version.pdf), 2026 figure via secondary summary | Self-selected sample. The 7% figure is **unverified** against the primary source |
| Figma AI report 2025 | 78% say AI makes them more efficient, but only 58% say it improves quality. Designers 40% vs developers 67–68% on quality | [Figma AI report 2025](https://figma.com/reports/ai-2025/), [TechRadar](https://www.techradar.com/pro/figmas-latest-survey-shows-ai-is-not-yet-living-up-to-its-over-hyped-promise) | 2,500 respondents |
| Home pages with WCAG failures | 95.9% in 2026 (from 94.8% in 2025). 56.1 errors per page on average | [WebAIM Million](https://webaim.org/projects/million/), [Priority Pixels](https://prioritypixels.co.uk/insights/web-accessibility-is-getting-worse-according-to-the-2026-webaim-million-report/) | First regression in years. Commentators link it partly to AI-built sites (causation **unverified**) |
| Accessibility of AI-generated UI | Academic work finds LLM UIs pass basic criteria (keyboard, contrast, semantics ~94%) but fail on ARIA and semantic meaning (541 violations across 300 interfaces). AudioEye-sponsored test: 15/15 AI-built sites failed WCAG AA; 81% of devs believe their AI code already meets standards | [W4A '25](https://mintviz.usv.ro/publications/2025.W4A.3.pdf), [ASSETS '26](https://faculty.washington.edu/wobbrock/pubs/assets-26.04.pdf), [VentureBeat/AudioEye (sponsored)](https://venturebeat.com/ai/we-asked-five-ai-tools-to-build-accessible-websites-all-15-sites-failed) | The sponsored study is not peer-reviewed |
| Vibe-coded apps used for business-critical apps | 9%. 72.3% worry about security | [Bubble survey](https://bubble.io/blog/2025-state-of-visual-development-ai-app-building/) | Vendor. n=793 |

### 1c. Adjacent markets and size proxies

| Metric | Value | Source | Notes |
|---|---|---|---|
| Global developers | 48.4M (Q3 2025). JavaScript ~26.9M | [SlashData](https://slashdata.co/post/global-developer-population-trends-2025-how-many-developers-are-there), [SlashData JS](https://www.slashdata.co/post/javascript-has-28-million-users-what-this-reveals-about-the-future-of-global-tech-teams) | No count of front-end developers alone exists |
| Figma customers | ~690k paid (Mar 2026). 1,635 with >$100k ARR (Jun 2026, +46% YoY). 67 with >$1M ARR (Dec 2025) | [Figma IR Q4 FY25](https://investor.figma.com/news-events/news/news-details/2026/Figma-Announces-Fourth-Quarter-and-Fiscal-Year-2025-Financial-Results/default.aspx), [Barchart Q2 2026](https://www.barchart.com/story/news/3672546/figma-announces-second-quarter-2026-financial-results) | Used below as a proxy for companies with a serious design org |
| Digital accessibility software market | ~$0.79–0.85B (2025), growing 6–9% a year to ~$1.3B by 2030 | [Grand View Research](https://www.grandviewresearch.com/industry-analysis/digital-accessibility-software-market-report), [Mordor](https://www.mordorintelligence.com/industry-reports/digital-accessibility-software-market) | Analyst-house estimates diverge |
| Design-systems tooling market | No credible standalone market-size figure found | — | Treat any published "DS market $X B" number as **unverified**. Proxies: Supernova ~$14M raised, Knapsack $10M Series A (2025), zeroheight private |
| Design-to-code / low-code market | Credible 2025–26 figures not found within this search budget | — | **unverified**. Generic low-code reports aren't useful for this wedge |

### 1d. Funding in adjacent categories (2025–2026)

| Company | Round | Date | Lead / notable investors | Link |
|---|---|---|---|---|
| CodeRabbit (AI code review) | $60M Series B at ~$550M post | Sep 2025 | Scale Venture Partners; NVentures, CRV | [TechCrunch](https://techcrunch.com/2025/09/16/coderabbit-raises-60m-valuing-the-2-year-old-ai-code-review-startup-at-550m/) |
| CodeRabbit | Reported $143M (terms **unverified**) | 2026 | Existing investors returned | [The Next Web](https://thenextweb.com/news/coderabbit-raised-143m-to-read-the-code-ai-wrote) |
| Graphite (AI code review) | $52M Series B (Accel), then acquired by Cursor (price undisclosed; reportedly above the $290M last valuation) | 2025 / 19 Dec 2025 | Accel; acquirer Cursor | [Cursor blog](https://cursor.com/blog/graphite), [TechCrunch](https://techcrunch.com/2025/12/19/cursor-continues-acquisition-spree-with-graphite-deal) |
| Greptile (AI code review) | $25M Series A (~$180M valuation reported) | Sep 2025 | Benchmark | [SiliconANGLE](https://siliconangle.com/2025/09/23/greptile-bags-25m-funding-take-coderabbit-graphite-ai-code-validation/) |
| Qodo (AI code integrity) | $70M Series B reported. Date and valuation **unverified** | — | Qumra Capital (reported) | Aggregator data only |
| Lovable | $330M Series B at $6.6B | Dec 2025 | CapitalG, Menlo Anthology | [TechCrunch](https://techcrunch.com/2025/12/18/vibe-coding-startup-lovable-raises-330m-at-a-6-6b-valuation/) |
| Replit | $400M Series D at $9B | Mar 2026 | Georgian | [SiliconANGLE](https://siliconangle.com/2026/03/12/vibe-coding-startup-replit-closes-400m-round-9b-valuation/) |
| Vercel (v0) | $300M Series F at $9.3B | Sep 2025 | Accel, GIC and others | [Business Wire](https://www.businesswire.com/news/home/20250930898216/en/Vercel-Closes-Series-F-at-$9.3B-Valuation-to-Scale-the-AI-Cloud) |
| Magic Patterns (AI UI design) | $6M Series A | Nov 2025 | Standard Capital, Essence VC | [Magic Patterns blog](https://www.magicpatterns.com/blog/series-a-and-magic-patterns-2-0) |
| Anima (design-to-code) | Undisclosed strategic investment from IBM | Feb 2026 | IBM | [SiliconANGLE](https://siliconangle.com/?p=729496) |
| Knapsack (design-system platform) | $10M Series A | 2025 | — | [CB Insights](https://www.cbinsights.com/company/knapsack/financials) (aggregator) |
| DevAlly (EAA accessibility compliance, AI) | €2M pre-seed | Oct 2025 | Miles Ahead Capital | [TechCrunch](https://techcrunch.com/2025/10/09/battlefield-alum-devally-raises-e2m-to-help-companies-with-europes-feisty-new-accessibility-law) |
| Nexus Inclusion (AI accessibility scanning) | €3.5M | May 2026 | — | [Dealroom](https://dealroom.co/news/129524-nexus-inclusion-raises-3-5m-for-ai-driven-digital-accessibility-platform/) |
| Enable Ventures | $50M accessibility-focused fund | Sep 2026 | — | [Axios Pro](https://www.axios.com/pro/health-tech-deals/2026/09/28/enable-ventures-50m-accessibility-fund) |

**Gap:** I found no funded company positioned specifically as a "brand/design-system conformance layer for coding agents". The 21st.dev "private component registry" and shadcn's private registries are the closest. No funding is disclosed for either (**unverified**).

### 1e. Regulatory drivers

| Driver | Status | Source | Demand effect |
|---|---|---|---|
| European Accessibility Act | Applies from 28 Jun 2025. Enforcement so far is complaint-led and soft. First reported fines: Czech ČOI, €800–€1,000 to 4 companies (Aug 2026). Norway: NOK 50k daily fines on a health company. Court order against Carrefour. Poland: 120+ complaints | [Level Access](https://www.levelaccess.com/blog/eaa-compliance-in-2026-how-enforcement-has-evolved-and-what-to-expect-next/), [Taylor Wessing Jun 2026](https://www.taylorwessing.com/en/insights-and-events/insights/2026/06/the-eaa-and-bfsg-recap-and-update), [Deque](https://www.deque.com/blog/early-signs-of-eaa-enforcement-across-europe/) | Buyers want proof of compliance (accessibility statements, audit trails) more than they fear fines yet. A "verified accessible by construction" claim makes procurement easier |
| US ADA Title III web lawsuits | 3,117 federal website suits in 2025 (+27%), 36% of all Title III filings. >5,000 a year including state courts (Level Access est.) | [Seyfarth / ADA Title III blog](https://www.adatitleiii.com/2026/03/federal-court-website-accessibility-lawsuit-filings-bounce-back-in-2025/) | Steady background risk for e-commerce, which accounts for ~69% of cases (secondary source, **unverified**) |
| DOJ ADA Title II rule (WCAG 2.1 AA for state/local government) | Deadline extended by interim final rule on 20 Apr 2026: to 26 Apr 2027 (pop. ≥50k) and 26 Apr 2028 (smaller). SBA Advocacy has urged withdrawal for small governments | [Federal Register](https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web), [UNC SOG](https://canons.sog.unc.edu/blog/2026/04/20/deadlines-to-comply-with-ada-web-accessibility-requirements-extended-by-one-year/) | Public-sector demand has moved to 2027–28. It is a secondary segment for us, with slow procurement |

### 1f. How AI is changing component and template businesses

| Evidence | Value | Source |
|---|---|---|
| Tailwind Labs | Docs traffic down ~40% over two years. Revenue down "almost 80%". 3 of 4 engineers laid off (6 Jan 2026). Wathan cited the "brutal impact AI has had on our business". Google AI Studio and Vercel then became sponsors | [DevClass](https://www.devclass.com/ai-ml/2026/01/08/tailwind-labs-lays-off-75-percent-of-its-engineers-thanks-to-brutal-impact-of-ai/4079571), [The Decoder](https://the-decoder.com/tailwinds-shattered-business-model-is-a-grim-warning-for-every-business-relying-on-site-visits-in-the-ai-era/) |
| Stack Overflow | Monthly questions down ~99% from the 2014 peak (~200k). Figures cited: 3,862 (Dec 2025), 1,304 (Jul 2026). The decline started before ChatGPT | [Pragmatic Engineer](https://newsletter.pragmaticengineer.com/p/are-llms-making-stackoverflow-irrelevant), [Gigazine](https://www.gigazine.net/news/20260108-stack-overflow-questions-drop/). The monthly figures are secondary (**unverified** exact values) |
| Distribution moving to registries and MCP | shadcn CLI 3.0 (Aug 2025) added namespaced/private registries plus an MCP server for any registry. Private GitHub registries followed (2026). Figma MCP + Code Connect provides design-system context to agents | [shadcn changelog](https://ui.shadcn.com/docs/changelog/2025-08-cli-3-mcp), [shadcn private GitHub registries](https://ui.shadcn.com/docs/changelog/2026-08-private-github-registries), [Figma blog](https://www.figma.com/blog/design-systems-ai-mcp/) |
| Template marketplaces | No reliable 2025–26 revenue data found (ThemeForest/Envato etc.) | **unverified** |

**What this means:** documentation, Q&A and template sales built on human page visits are losing value. Copy-paste components are commoditised, because agents generate shadcn/Tailwind code for free. Value is moving to (a) context agents use (registries, MCP), which is now plumbing that shadcn and Figma give away, and (b) **assurance**: proving output conforms, which is where investors are paying (code review), and (c) enterprise-specific customisation (private tokens and components). The positioning goes after (a)+(b)+(c) for UI specifically.

---

## 2. TAM / SAM / SOM

### Product definition used for sizing
An annual B2B subscription per organisation (not per seat) that includes:
1. A private, brand-themed component registry served to agents via MCP.
2. Automated verification of agent-generated UI (token/brand conformance, accessibility, production checks) in CI or PR review.
3. Optionally, managed theming or onboarding services.

### Segments and price assumptions

| Segment | Definition | Count assumption (cons / base / opt) | Basis | Annual price (cons / base / opt) |
|---|---|---|---|---|
| A. Enterprise | Large orgs with a dedicated design-system team and several product front-ends | 1,500 / 2,000 / 3,000 | Figma had 1,635 customers >$100k ARR (Jun 2026), a proxy for a serious design org. Global enterprises not on Figma >$100k add some headroom. **Assumption** | $40k / $60k / $100k. Comparable: AI code-review and accessibility platforms sell enterprise contracts in the tens of thousands of dollars (**unverified**, no public price lists for enterprise tiers) |
| B. Mid-market / scale-ups | 10–200 front-end engineers, a brand system (formal or informal), coding agents in use | 15,000 / 30,000 / 50,000 | Figma ~690k paid customers, of which a small share are mid-size product companies. zeroheight: most DS respondents have dedicated teams. **Assumption, not sourced** | $8k / $12k / $18k (roughly $700–$1,500 a month team plan) |
| C. SMB / agencies / startups | Small product teams and agencies shipping multiple branded sites with agents | 75,000 / 150,000 / 250,000 | 48.4M devs and ~27M JS devs globally; Lovable/Replit-scale adoption. **Assumption** | $600 / $1,200 / $2,400 ($50–$200 a month) |

### TAM: everyone who could buy "design-system governance for AI-generated UI", any stack

| Case | A | B | C | **TAM** |
|---|---|---|---|---|
| Conservative | 1,500 × $40k = $60M | 15,000 × $8k = $120M | 75,000 × $600 = $45M | **$225M** |
| Base | 2,000 × $60k = $120M | 30,000 × $12k = $360M | 150,000 × $1.2k = $180M | **$660M** |
| Optimistic | 3,000 × $100k = $300M | 50,000 × $18k = $900M | 250,000 × $2.4k = $600M | **$1.8B** |

**Top-down sanity check.** Menlo's $34.0B 2026 AI-coding spend × 1–3% for a UI-governance layer gives $0.34–1.0B, which agrees with the base-to-optimistic range. The adjacent digital-accessibility software market is ~$0.8B today. We would take only a slice of it, as a "prevent at generation time" wedge.

### SAM: what this product can serve in the next 2–3 years

Filters applied to TAM:
- **React share of web front-ends:** ~40% (base). Stack Overflow surveys typically show React as the most-used web framework at about 40% of respondents. The exact 2025 figure is **unverified** here.
- **Tailwind/shadcn-compatible stack, or willing to adopt one:** 50% of React shops (base). **Assumption.** Tailwind is the dominant utility CSS, and shadcn is the default output of v0, Lovable and Bolt.
- **Actively using coding agents:** ~85% (JetBrains: 90% weekly agent use among professional developers in 2026).
- **Go-to-market reach (English-language + EU, self-serve and inbound):** included in the percentages below.

| Case | Combined filter | **SAM** |
|---|---|---|
| Conservative | 12% | **~$27M** |
| Base | 17% (0.40 × 0.50 × 0.85) | **~$112M** |
| Optimistic | 25% (broader framework support later, e.g. Vue/Svelte adapters) | **~$450M** |

### SOM: realistic capture in 3–5 years for a solo founder, then a small team

| Case | Enterprise | Mid-market | SMB/agency | **ARR** | % of SAM |
|---|---|---|---|---|---|
| Conservative | 2 × $40k = $80k | 30 × $8k = $240k | 200 × $600 = $120k | **~$0.44M** | ~1.6% |
| Base | 10 × $60k = $600k | 150 × $12k = $1.8M | 800 × $1.2k = $0.96M | **~$3.4M** | ~3% |
| Optimistic | 40 × $100k = $4M | 500 × $18k = $9M | 3,000 × $2.4k = $7.2M | **~$20M** | ~4.5% |

**Assumptions to stress-test:**
- Willingness to pay for verification *separately* from the agent (Cursor/Claude Code) and from Figma. Platforms can bundle it. Cursor bought Graphite.
- Whether enterprises accept an *external* registry, or insist on self-hosting. This affects price and sales cycle.
- Segment counts B and C are the softest numbers in the model. Validate them with 20–30 discovery calls before quoting them to investors.
- The open-source library is the acquisition channel. The Tailwind case shows OSS traffic can collapse when agents generate the code, so MCP/registry installs, not docs visits, must be the funnel metric.

---

## 3. Tailwinds and headwinds

### Five tailwinds
1. **Huge, fast-growing spend on agents writing code.** $34.0B in enterprise AI coding spend in 2026, 7.7x YoY (Menlo). 90% of professional devs use agents weekly (JetBrains). More generated UI means more off-brand, inaccessible UI to catch.
2. **Verification has become its own category with investor backing.** CodeRabbit (Scale: "governance layer AI development desperately needs"), Greptile (Benchmark), Graphite to Cursor, and Menlo naming review and maintenance as a growth area. A UI-specific verifier is a natural next layer.
3. **Trust gap backed by data.** 96% don't fully trust AI code, but only 48% always verify it (Sonar). 46% distrust accuracy (Stack Overflow). zeroheight finds design generation the lowest-satisfaction AI use case (-53) and widespread "shadow AI" around design systems.
4. **Accessibility liability keeps building.** 3,117 US federal web suits in 2025 (+27%), EAA live with first fines, Title II deadlines in 2027–28, and 95.9% of home pages still failing WCAG. "Accessible by construction plus a CI gate" is easy to explain to buyers.
5. **The plumbing exists and is standardised.** MCP, shadcn namespaced/private registries with built-in MCP, and Figma MCP + Code Connect. The product can be a thin, valuable layer on top of open standards instead of building distribution infrastructure.

### Five headwinds
1. **Platform bundling risk.** Figma (MCP, Code Connect, Make), Vercel (v0 + shadcn), Cursor (Graphite) and the labs can each add "design-system conformance" as a feature. shadcn already gives away private registries and MCP.
2. **Agents make components cheap.** The Tailwind Labs collapse (-80% revenue, -40% docs traffic) shows component and template revenue is weakening, and OSS-traffic funnels may shrink too.
3. **No measured budget line yet.** There is no credible "design-systems tooling" market figure. zeroheight reports a resource crisis in DS teams, and only ~7% report full DS adoption (**unverified**). The buyer (DS lead) often lacks budget authority.
4. **Regulatory pressure is real but slow and soft.** EAA fines are small so far, enforcement favours remediation, and the DOJ pushed Title II out by a year (with calls to withdraw it for small governments). Accessibility overlays have also made buyers sceptical of "automated compliance" claims.
5. **Solo-founder enterprise motion.** Enterprise security reviews, self-hosting demands and long cycles go against a one-person company. Stack lock-in (React/Tailwind/Motion) limits SAM until other frameworks are supported.

---

## 4. What investors and analysts are saying

- **Menlo Ventures (Nov 2026):** coding is the standout category ($34.0B). The labs' own agents take 70%, AI-native vendors take 96% of coding spend, and demand is growing for tools that review, deploy and maintain code (Greptile named). On why coding works: "compilers check whether code builds, and tests check whether it behaves as expected", which explains why *UI conformance*, which has no compiler, needs dedicated verification. [Menlo 2026 report](https://menlovc.com/perspective/2026-the-state-of-enterprise-ai/)
- **Menlo Ventures (Dec 2025):** coding was generative AI's first "killer use case". It went from $550M (2024) to $4.0B (2025). [Menlo 2025](https://menlovc.com/perspective/2025-the-state-of-generative-AI-in-the-enterprise/)
- **Scale Venture Partners, Andy Vitus (Sep 2025, on CodeRabbit):** "acting as the governance layer AI development desperately needs". He also argues code review has become the bottleneck as AI speeds up writing code. [Scale VP blog](https://www.scalevp.com/blog/announcing-our-investment-in-coderabbit), [Yahoo/Business Wire](https://finance.yahoo.com/news/coderabbit-raises-60m-series-b-130000720.html)
- **Gartner (Jul 2025):** by 2028, 90% of enterprise software engineers will use AI code assistants, up from under 14% in early 2024. Engineers move to an "AI-first" mindset, steering agents with context and constraints. A design system is exactly that kind of constraint. [Gartner press release](https://www.gartner.com/en/newsroom/press-releases/2025-07-01-gartner-identifies-the-top-strategic-trends-in-software-engineering-for-2025-and-beyond)
- **Bessemer (Aug 2025):** billions in venture capital have gone into AI developer tools, and new developer-platform categories are emerging. Their agentic-engineering deck warns that "90% of our code is AI-written" is not the same as agentic engineering. [BVP State of AI 2025](https://www.bvp.com/atlas/the-state-of-ai-2025), [BVP dev tooling roadmap](https://www.bvp.com/atlas/roadmap-developer-tooling-for-software-3-0)
- **a16z:** I found no a16z essay specifically on design systems plus agents (**gap**). Adjacent: "How generative AI is remaking UI/UX design" and "Nine emerging developer patterns for the AI era". [a16z](https://a16z.com/how-generative-ai-is-remaking-ui-ux-design/), [a16z](https://a16z.com/nine-emerging-developer-patterns-for-the-ai-era/)
- **Practitioner and analyst framing that matches the positioning:**
  - O'Reilly Radar (Aug 2026): "The design system becomes a source of truth for both humans and agents." [O'Reilly](https://www.oreilly.com/radar/the-design-system-as-the-control-plane-for-ai-generated-ui/)
  - Figma (Aug 2025): design systems are what keep agent output on-brand, and MCP is "the unlock". [Figma blog](https://www.figma.com/blog/design-systems-ai-mcp/)
- **No quotes found from Sequoia, Battery, Insight, Forrester or IDC** specific to this space within the search budget (**gap**). Insight Partners did lead Evinced's $55M Series C in accessibility. Date not confirmed (**unverified**).

---

## Open gaps (not verified in this pass)
- Standalone market size for design-systems tooling, design-to-code and low-code (no credible 2025–26 figures found).
- The exact React/Tailwind usage share for 2025–26 (the SAM filters use assumptions).
- Enterprise price points for comparable tools (CodeRabbit, Evinced, Level Access, zeroheight enterprise).
- Final close terms of Cursor's 2026 round. Qodo's round date. CodeRabbit's $143M round terms.
- Template marketplace revenue trends (Envato/ThemeForest, Tailwind Plus specifics beyond "almost 80%").
