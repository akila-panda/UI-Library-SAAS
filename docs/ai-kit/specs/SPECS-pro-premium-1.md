# Pro specs: Bento product showcase and Integrations directory (SPECS.md format)

Both meet the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Both accept `className`, spread remaining native `<section>` props and take user-facing strings through props or a `labels` object.

---

## Pro Premium: Bento Product Showcase: `pro/premium/bento-showcase`
Section header plus a bento grid of product tiles. Each tile has copy and a visual (custom node or screenshot). Tiles come in five sizes.

**Parts:** `BentoShowcase`

| Prop | Type | Default |
|---|---|---|
| items | `{ id, title, description?, eyebrow?, badge?, size?, visual?, visualLabel?, image?: { src, alt, width?, height? }, href? }[]` | required |
| title / description | ReactNode | — |
| action | ReactNode (button or link under the header) | — |

`size`: `sm` (2 of 6 columns), `md` (3), `wide` (4), `lg` (4 columns, 2 rows), `tall` (2 columns, 2 rows). Default `md`. One column on mobile, two from `sm`, six from `lg`.

**Motion:** tiles reveal with `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8). On a mouse, a soft spotlight follows the pointer inside the hovered tile. Border colour fades on hover.
**A11y:** each tile is an `<article>` with a heading. With `href` the title is the link and its hit area covers the tile (one tab stop per tile); the focus ring is drawn on the tile. Visuals are `aria-hidden` unless `visualLabel` or `image.alt` is set. No hover-only information.
**Reduced motion:** no travel and no pointer-following spotlight; tiles fade in.
**Responsive:** see sizes above; spans only apply from `lg`.

---

## Pro Premium: Integrations Directory: `pro/premium/integrations-directory`
Searchable, filterable grid of integration cards with connect / disconnect.

**Parts:** `IntegrationsDirectory`

| Prop | Type | Default |
|---|---|---|
| integrations | `{ id, name, description, category, icon?, href?, badge? }[]` | required |
| categories | string[] | derived from items, in order of first use |
| connectedIds / defaultConnectedIds | string[] | [] |
| onConnectedChange | (ids, change: { id, connected }) => void. Omit to hide the connect buttons | — |
| defaultQuery / defaultCategory | string | "" / all |
| title / description | ReactNode | — |
| labels | partial label object | English |

**Motion:** cards reveal on first view (stagger, max 8); when filtering, cards leave with a fade and the rest slide to their new place (layout, `spring.snappy`).
**A11y:** a labelled search field; category filters are buttons with `aria-pressed`; the result count is a polite live region. Cards are list items with headings. The connect button reads "Connect <name>" / "Disconnect <name>" and the connected state is also shown as text. The empty state offers "Clear filters" and returns focus to the search field.
**Reduced motion:** no sliding and no travel: cards fade.
**Responsive:** one column on mobile, two from `sm`, three from `lg`; the filter row scrolls sideways.
