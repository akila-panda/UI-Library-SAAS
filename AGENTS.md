# Agent rules

- Plans and specs: `docs/` (DEV.md quality bar, SPECS.md, ROADMAP.md). Update ROADMAP checkboxes when work lands.
- Component source: `packages/react/src/<category>/<name>/{index.tsx,demo.tsx,meta.json}`; register it in `registry.json` and `apps/www/components/component-preview.tsx`; add `content/docs/components/<name>.mdx` and a Playwright test.
- Import `cn` from `@/lib/utils` and motion values from `@/lib/motion` (tokens). No hard-coded durations, easings or springs.
- Animate only transform/opacity/filter/clip-path; honour `prefers-reduced-motion`; logical properties only (RTL); pause loops off-screen.
- Never copy competitor code or designs.
