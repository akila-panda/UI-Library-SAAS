## Pro: Comparison C — Collapsible feature matrix — `pro/comparison/collapsible-matrix`
Plan comparison table. Features are grouped; each group collapses. Plan header stays at the top while scrolling. Built from the free Comparison Table (#42) plan-matrix variant.

| Prop | Type | Default |
|---|---|---|
| plans | MatrixPlan[] `{ id, name, price?, description?, badge?, highlighted?, cta? }` | — |
| groups | MatrixGroup[] `{ id, title, features: { id, name, hint?, values: Record<planId, boolean \| string \| number> }[] }` | — |
| title / description | ReactNode | — |
| defaultOpen | string[] \| "all" | first group |
| stickyHeader | boolean (wide screens) | true |
| labels | { included, notIncluded, expandAll, collapseAll, features(n), status(open, total) } | English |
| as | "h1"–"h4" | "h2" |

**Implementation:** a real `<table>`; each group is a `<tbody>` with a header row (a `<th scope="rowgroup">` holding the toggle button) and one row per feature. `true` shows a check, `false` or a missing value a dash, anything else is shown as text. Rows of a group that is opened by the user fade in (`duration.base`, `ease.enter`, stagger `stagger.base`, max 8); groups open at first render are visible at once. Rows are not animated in height, so there is no layout animation. Chevron turns with `duration.fast`. On phones the table scrolls sideways inside its wrapper with the feature column pinned (`start-0`); the plan header is sticky from `md`.
**A11y:** header buttons use `aria-expanded`; a polite status line reports "2 of 4 groups expanded"; check and dash cells carry screen-reader text ("Included", "Not included"); feature names are row headers.
**Reduced motion:** rows use the `reduced` fade, chevron does not animate.
**RTL:** logical properties only; the pinned column sits at the reading start.
**Touch:** buttons are full-width rows (≥ 44px).
