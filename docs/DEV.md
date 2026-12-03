# Dev Docs

## Tech Stack
| Area | Choice |
|---|---|
| Monorepo | Turborepo + pnpm |
| Site/docs | Next.js + Fumadocs |
| Styling | Tailwind CSS v4 |
| Animation | Motion (React), motion-v (Vue) |
| Language | TypeScript |
| Distribution | shadcn registry, shadcn-vue registry |
| Pro access | Polar license keys, validated against Polar's API by the Pro registry (no auth, no DB at launch) |
| Payments | Polar (primary), Creem (backup) |
| Email | Resend |
| Hosting | Vercel (Pro plan, $20/mo, once selling: Hobby is non-commercial) |
| AI | Vercel AI SDK + Claude/OpenAI |
| MCP | MCP TypeScript SDK |
| UI primitives | Radix UI, cmdk |
| Tables / charts / dates | TanStack Table, Recharts, date-fns |
| Forms | react-hook-form + zod |
| Wrapped libs | Sonner (toast), canvas-confetti |
| Testing/previews | Playwright (tests); Fumadocs preview pages (demos). No Storybook. |
| Analytics | PostHog |
| i18n / RTL | next-intl, Tailwind logical properties |
| Version control | GitHub org named after the brand (public free repo, private Pro repo). Until the private repo exists, Pro code lives in the gitignored `pro/` folder: local only, so back it up. |

## Repo Structure (draft)
```
apps/
  www/            # site + docs
packages/
  react/          # React components
  vue/            # Vue components (Month 4+, don't create yet)
  shared/         # tokens, tailwind preset, utils
  registry/       # registry build output
  mcp/            # MCP server (free)
```

## Architecture Principle
Shared source across frameworks: design tokens, Tailwind classes, animation configs and docs metadata are written once. Only the framework wrappers differ.

## Naming
`category/component-name` (e.g. `landing/animated-hero`, `dashboard/stat-card`)

## Component Quality Bar (required)
- Accessible (keyboard, ARIA, reduced-motion)
- Dark + light mode
- RTL-ready (logical properties only)
- Mobile-first, responsive
- Typed props, sensible defaults
- No copied competitor code or designs

- Mobile + Safari tested; performance budget published
- Animate only transform / opacity / filter / clip-path; blur ≤ 8 px (one exception: `background-position` on text-sized areas, e.g. Gradient Text)
- Pause loops when off-screen or the tab is hidden
- Auto-scrolling content (>5 s) gets a pause control (WCAG 2.2.2)
- No scroll-jacking; content visible without animation
- Each item installs on its own (no global deps)
- Tailwind v4 + tw-animate-css (not tailwindcss-animate)

## Motion Tokens (starting values — test on a mid-range Android phone)
| Token | Value | Use |
|---|---|---|
| duration.instant | 100 ms | hover, press |
| duration.fast | 150 ms | tooltips, fades |
| duration.base | 250 ms | menus, tabs, cards |
| duration.slow | 400 ms | panels, modals |
| duration.hero | 700 ms | one-off hero entrances |
| ease.standard | cubic-bezier(0.2, 0, 0, 1) | general |
| ease.enter | cubic-bezier(0, 0, 0.2, 1) | entering |
| ease.exit | cubic-bezier(0.4, 0, 1, 1) | leaving |
| spring.snappy | visualDuration 0.3, bounce 0 | menus, toggles (default) |
| spring.gentle | visualDuration 0.5, bounce 0.15 | cards, drawers |
| spring.playful | visualDuration 0.6, bounce 0.3 | success states only |
| stagger.base | 40 ms, max 8 items | lists, grids |
| distance.reveal | 12–16 px | scroll reveals |
| reduced-motion | 150 ms opacity fade; stop loops; final values shown | all |

Expose as CSS variables + a TS export; wrap apps in Motion's `MotionConfig`.
Use CSS scroll-driven animations first for reveals/progress, with a Motion fallback.

## Agent-Ready Registry (MVP)
- shadcn registry best practices: clear descriptions, accurate `dependencies` / `registryDependencies`, kebab-case names, unique `@namespace`
- llms.txt + per-component `.md` docs
- Rich JSON install errors
- Pro: authenticated registry. The user's Polar license key is sent as a header; the registry route validates it with Polar's API (Team: one key per seat, 10 seats)
- Ship an AGENTS.md / rules file users can drop into Cursor or Claude Code

## Docs Per Component
1. Live preview
2. Install (CLI + manual)
3. Props table
4. Examples / variants
5. Controls: motion (full/reduced), dark/light, RTL switch
6. Performance-cost badge + a11y notes

## Analytics Events
`copy_code`, `cli_install`, `purchase`
