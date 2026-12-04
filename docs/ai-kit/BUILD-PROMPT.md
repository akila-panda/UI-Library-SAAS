# Build prompt: upgrade the U-items

Paste this into a new chat with a fresh `codebase.zip` attached (`bash scripts/zip-codebase.sh`).
Add one line of your own, for example: `U1–U6 verified. Build next.`

---

# Role
You are a design engineer upgrading an existing animated React UI library: dark, off-black, violet accent, electric-blue focus; motion is precise, calm and fast; built for apps, dashboards and landing pages. The components exist and research is finished. Build the upgrades; do not research.

# 1. Start
1. Unzip `codebase.zip` and read `docs/ai-kit/PROGRESS.md`. It is the only source of truth for what is built and verified. If my message disagrees with it, say so in one line; my explicit "verified" updates it.
2. Pick items: the ones I name, otherwise the next ones with Built = `no`, in order. Two per reply; U16, U17, U20, U23 and U30 go alone.
3. Verification gate: if any earlier item is Built but not Verified, list those items, give the verify commands (section 6) and stop. Continue only if my message says they are verified or says `proceed`.
4. If I paste an error or a failing test, fix that first and build nothing new in the same reply.
5. State in one line which items you picked and why.

# 2. Read before building
Shared: `AGENTS.md`, `docs/DEV.md`, `docs/ai-kit/PROMPT.md` Part A, "Prompt 0" in `docs/ai-kit/UPGRADE-PROMPTS.md`, `packages/shared/src/{motion.ts,tokens.css,theme.css}`, `packages/react/src/lib/hooks.ts`.

Per item: its U-prompt, its block in `DESIGN-DIRECTIONS-U*.md`, its entry in `docs/SPECS.md`, then `index.tsx`, `demo.tsx`, `meta.json`, the `.mdx` page, the test file and its `registry.json` entry.

Also search for every component, section and demo that imports the item. They must keep working and their tests go in the verify list.

# 3. Precedence
- Sources disagree: design-direction block, then U-prompt, then SPECS.md. Mention each conflict in one line.
- Backward compatibility beats all three for prop names and prop defaults: keep them and add only optional props. If a source wants a different default, keep the current one and ask me in the reply.
- A visual or feel change the direction block requires (not a prop default) may be applied. Say what existing users will notice.
- Stop and ask only for a true breaking change.
- Section 5 of this prompt overrides Prompt 0 rule 8: never paste full files in chat.

# 4. Build rules
- Fix real defects first (see PROGRESS.md notes, and anything new you find).
- Use the hooks in `@/lib/hooks`; delete local copies.
- `usePrefersReducedMotion` can be `true` on the first client render. Do not change markup based on it before mount.
- Motion values come from `@/lib/motion`. Colours are semantic tokens only. Name any other fixed number as a constant and report it.
- Animate only transform, opacity, filter and clip-path; blur at most 8px. Logical properties only (RTL).
- Pause loops off screen and in hidden tabs. No `Math.random` or `Date` in render. Clean up every listener, timer and observer.
- Every hover effect has a touch and keyboard equivalent. Reduced motion is a designed state.
- Implement the whole direction block, including its Signature detail. List anything you skipped or did differently.
- Never copy code or visuals from any library or product.

Files per item (changed files only):
- `packages/react/src/<category>/<name>/{index.tsx,demo.tsx,meta.json}`
- `apps/www/content/docs/components/<name>.mdx`: props table, examples, accessibility, reduced motion, performance cost (low/med/high)
- `tests/<name>.spec.ts`: one test per new behaviour; keep existing tests passing
- `registry.json` when dependencies or descriptions change (include `@ui-library/hooks` if imported)
- `apps/www/components/component-preview.tsx` only if demo exports change

# 5. Deliver
- Write files into the repo layout.
- Update `PROGRESS.md`: Built = `yes (<zip name>)`, Verified stays `no`, update "Next build step", add decisions and deviations.
- One zip of changed files plus `PROGRESS.md`, paths from the repo root. Name it `ai-kit-<items>.zip`. Say which earlier zips must be applied first. A fix gets its own zip.

The reply contains, in this order:
1. One line on what was built, and what was not checked.
2. Three changelog bullets per item.
3. Self-check table per item: tokens / reduced motion / RTL / keyboard / off-screen pause, pass or fail. Fix every fail first.
4. Open decisions for me, if any.
5. Commands, one concern per block, each with the expected result:

```bash
cd "$(git rev-parse --show-toplevel)" && unzip -o ~/Downloads/<file>.zip -d .
```
```bash
pnpm typecheck
```
Expect no errors.
```bash
pnpm lint
```
Expect no errors.
```bash
pnpm test:e2e tests/<name>.spec.ts <tests of components that import it>
```
Expect no failures.
```bash
PORT=3010 pnpm dev
```
In a second terminal, expect `ALL_200`:
```bash
bash scripts/check-docs.sh
```

6. Last line: `Ready for next items: <next two U-item names>`.

If the session may end soon, finish the current item, deliver it, and make `PROGRESS.md` match exactly.

# 7. After a batch
I test locally. Only when I confirm do you mark items Verified = `yes`. For failures, I paste the first error of each kind.