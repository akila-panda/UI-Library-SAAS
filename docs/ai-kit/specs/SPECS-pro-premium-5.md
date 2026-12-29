# Pro spec: Order history (SPECS.md format)

Meets the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Accepts `className`, spreads remaining native `<section>` props and takes user-facing strings through `labels`.

---

## Pro Premium: Order History: `pro/premium/order-history`
A customer's past orders: status filter, search, expandable order cards with items, shipping, a tracking timeline, and reorder / track / invoice actions. "Show more" pages through long lists.

**Parts:** `OrderHistory`

| Prop | Type | Default |
|---|---|---|
| orders | `Order[]` | required |
| currency | ISO 4217 string | `"USD"` |
| locale | string | user locale |
| pageSize | number | `5` |
| defaultExpandedId | string | — |
| onReorder / onTrack / onInvoice | `(order) => void` (a button shows only if the handler is given) | — |
| title / description | ReactNode | "Order history" / — |
| labels | partial label object | English |

`Order`: `{ id, number, date, status: "processing" | "shipped" | "delivered" | "cancelled", items: { id, name, variant?, quantity, price, image? }[], total, shipping?: { address: string[], method? }, tracking?: { carrier?, trackingNumber?, steps: { label, date?, done }[] } }`. Amounts are in major units.

**Motion:** cards reveal in order (`distance.reveal`, `ease.enter`, `stagger.base`, capped at `stagger.maxItems`); details expand in height (`duration.base`, `ease.enter`); when you filter, leaving cards fade and the rest slide (`spring.snappy`).
**A11y:** filters are buttons with `aria-pressed` in a labelled group; the search has a label; the result count is announced politely; each order is an `article` with a heading; the details button has `aria-expanded` and `aria-controls`; status is text, not colour alone; tracking steps are an ordered list with "Completed" / "Upcoming" text for screen readers; empty state is a message with a Clear filters button.
**Reduced motion:** opacity only; details do not animate height; cards do not slide.
**Responsive:** one column; totals and actions wrap under the order title on narrow screens.
