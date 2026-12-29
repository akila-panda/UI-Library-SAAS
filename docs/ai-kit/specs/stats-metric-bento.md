## Pro: Stats C — Metric bento — `pro/stats/metric-bento`
Bento grid of metric tiles. Each tile has a label, a big number that counts up once, an optional change chip, a description and one small visual (bars, line or segments). Built from the free Stats (#41) and Stat Card (#28) patterns.

| Prop | Type | Default |
|---|---|---|
| metrics | BentoMetric[] `{ id, label, value, prefix?, suffix?, decimals?, compact?, description?, change?: { value, label?, positive? }, visual?, size? }` | — |
| visual | `{ type: "bars", data, label? }` \| `{ type: "line", data, label? }` \| `{ type: "segments", filled, total?, label? }` | — |
| size | "sm" \| "wide" \| "tall" \| "lg" (1×1, 2×1, 1×2, 2×2 on wide screens) | "sm" |
| title / description | ReactNode | — |
| locale | string (BCP 47) | browser |
| labels | { up, down } | English |
| as | "h1"–"h4" | "h2" |

**Implementation:** CSS grid, 1 column on phones, 2 on tablets, 4 on desktop, `grid-flow-dense`. Tile reveal on scroll: `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8). Number counts 0 → value once, `duration.hero` + `ease.enter`. Bars scale up (scaleY) with stagger, segments scale in (scaleX), the line fades in. Plain text content is visible before JS runs.
**A11y:** tiles are list items; the animated number is `aria-hidden` and a screen-reader span holds the final value; change chip has text ("Up 18.4%") and an arrow, not colour alone; visuals are hidden unless a `label` is given, then `role="img"`.
**Reduced motion:** final numbers at once, tiles fade only, visuals fade only.
**RTL:** logical properties only; segments and bars follow reading direction.
**Touch:** no hover-only content.
