# Pro spec: Empty-states pack (SPECS.md format)

Meets the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Accepts `className`, spreads remaining native `<section>` props and takes user-facing strings through props.

---

## Pro Premium: Empty States: `pro/premium/empty-states`
Seven ready-made empty and edge states with drawn illustrations: no results, no data, inbox zero, error, offline, no permission and first run. One component, one `variant` prop; every string and the illustration can be replaced.

**Parts:** `EmptyState`, `emptyStatePresets`

| Prop | Type | Default |
|---|---|---|
| variant | `"no-results" \| "no-data" \| "inbox-zero" \| "error" \| "offline" \| "no-permission" \| "first-run"` | `"no-data"` |
| title / description | ReactNode | from the variant's preset |
| actions | ReactNode (buttons or links) | — |
| illustration | ReactNode (replaces the drawing) or `null` (hides it) | variant drawing |
| size | `"sm" \| "md" \| "lg"` | `"md"` |
| headingLevel | `2 \| 3 \| 4` | `3` |
| announce | boolean (adds `role="status"`) | `false` |

**Motion:** content reveals in order (`distance.reveal`, `ease.enter`, `stagger.base`). The drawing floats slowly (`duration.hero`, `ease.standard`) only while on screen.
**A11y:** a labelled `section`; one heading with a configurable level; the drawing is `aria-hidden`; meaning is never carried by the drawing alone; `announce` makes dynamic states (offline, error) speak when they appear.
**Reduced motion:** content fades in without travel; the drawing does not float.
**Responsive:** centred column; the actions wrap; sizes change padding and drawing size only.
