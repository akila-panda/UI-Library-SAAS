# Week 1 Setup Checklist (10–16 Dec)

Verify versions on the day; commands may change.

## 0. Prerequisites
- [ ] Node 22 LTS, pnpm (`corepack enable`), Git, VS Code
- [ ] GitHub org created (name decided)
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
- [ ] `tokens.css`: CSS variables for colours + motion tokens (DEV.md)
- [ ] `motion.ts`: TS export of durations, easings, springs
- [ ] `cn.ts`: clsx + tailwind-merge helper
- [ ] Tailwind v4 `@theme` preset importing tokens.css

## 4. React package
```bash
cd packages/react
pnpm init
pnpm add -D typescript @types/react react react-dom
pnpm add motion @radix-ui/react-slot
```
- [ ] Folder per component: `src/landing/<name>/{index.tsx, demo.tsx, meta.json}`
- [ ] `meta.json`: title, description, tags, category, dependencies (used by the registry, docs and MCP)

## 5. Registry (shadcn)
- [ ] `registry.json` at the repo root, with `@<name>` namespace
- [ ] Build: `pnpm dlx shadcn@latest build` → output to `apps/www/public/r`
- [ ] Test install in a blank Next.js app:
  `pnpm dlx shadcn@latest add https://<domain>/r/bento-grid.json`

## 6. Quality tooling
```bash
pnpm add -D -w eslint prettier @storybook/react-vite playwright
```
- [ ] Storybook in `packages/react`
- [ ] Playwright: reduced-motion + mobile viewport smoke tests
- [ ] GitHub Actions: lint, typecheck, registry build on every PR

## 7. Repo hygiene
- [ ] LICENSE (MIT), README (1-line pitch, GIF, install command)
- [ ] CONTRIBUTING.md, issue templates
- [ ] GitHub Discussions on
- [ ] AGENTS.md (rules for AI tools)

## 8. Deploy
- [ ] Vercel project → `apps/www`, root build `turbo build --filter=www`
- [ ] Domain connected

## 9. Marketing (Week 1)
- [ ] X account; bio + link to the waitlist
- [ ] First build-in-public post (setup + tokens preview)

## Done when
Docs site live, tokens working, one placeholder component installs via the shadcn CLI.
