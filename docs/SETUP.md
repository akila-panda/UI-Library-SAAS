# Week 1 Setup Checklist (10–16 Dec)

Scaffold done early (3 Dec) under placeholder name `ui-library` (rename: `registry.json` name, root `package.json`, `apps/www/lib/shared.ts`, README). Local preview: port 3010.

Verify versions on the day; commands may change.

## 0. Prerequisites
- [ ] Node 22 LTS, pnpm (`corepack enable`), Git, VS Code
- [ ] GitHub org created (named after the brand); transfer `UI-Library-SAAS` into it
- [ ] Vercel account linked to GitHub

## 1. Monorepo
```bash
pnpm dlx create-turbo@latest <name> --package-manager pnpm
cd <name>
rm -rf apps/web apps/docs packages/ui
mkdir -p apps packages/{react,shared,registry,mcp}
```

## 2. Docs site (Next.js + Fumadocs)
```bash
cd apps
pnpm create fumadocs-app www   # choose: Next.js, Tailwind, MDX
cd www
pnpm add motion clsx tailwind-merge
pnpm add -D tw-animate-css
```

## 3. Shared package (tokens)
`packages/shared/`
- [x] `tokens.css`: CSS variables for colours + motion tokens (DEV.md)
- [x] `motion.ts`: TS export of durations, easings, springs
- [x] `cn`: lives in `packages/react/src/lib/utils.ts` (shadcn's `@/lib/utils`)
- [x] Tailwind v4 `@theme` in tokens.css; www imports it

## 4. React package
```bash
cd packages/react
pnpm init
pnpm add -D typescript @types/react react react-dom
pnpm add motion @radix-ui/react-slot
```
- [x] Folder per component: `src/landing/<name>/{index.tsx, demo.tsx, meta.json}`
- [x] `meta.json`: title, description, tags, category, dependencies (used by the registry, docs and MCP)

## 5. Registry (shadcn)
- [x] `registry.json` at the repo root, with `@<name>` namespace
- [x] Build: `pnpm dlx shadcn@latest build` → output to `apps/www/public/r`
- [x] Test install in a blank Next.js app:
  `pnpm dlx shadcn@latest add https://<domain>/r/bento-grid.json`

## 6. Quality tooling
```bash
pnpm add -D -w eslint prettier @playwright/test
```
- [x] Playwright: reduced-motion + mobile viewport smoke tests
- [x] GitHub Actions: lint, typecheck, registry build on every PR

## 7. Repo hygiene
- [x] LICENSE (MIT), README (1-line pitch, GIF, install command)
- [x] CONTRIBUTING.md, issue templates
- [ ] GitHub Discussions on
- [x] AGENTS.md (rules for AI tools)

## 8. Deploy
- [ ] Vercel project → `apps/www`, build command `pnpm build` (builds the registry first)
- [ ] Domain connected

## 9. Marketing (Week 1)
- [ ] X account; bio + link to the waitlist
- [ ] First build-in-public post (setup + tokens preview)

## Done when
Docs site live, tokens working, one placeholder component installs via the shadcn CLI.
