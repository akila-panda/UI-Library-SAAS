## Pro: Cart drawer + checkout — `pro/cart/cart-drawer`
Slide-over cart in three steps: cart, checkout form, confirmation. Built on the free Dialog (#22) with Radix Dialog, so focus is trapped, Esc closes, the page behind is inert and focus returns to the trigger.

| Prop | Type | Default |
|---|---|---|
| trigger | ReactNode \| (count) => ReactNode | — |
| open / defaultOpen / onOpenChange | boolean / boolean / (open) => void | uncontrolled / false |
| items / defaultItems / onItemsChange | CartItem[] `{ id, name, price, quantity, variant?, image?, maxQuantity? }` | [] |
| currency / locale | ISO 4217 / BCP 47 | "USD" / browser |
| deliveryOptions | { id, label, description?, price, freeOver? }[] | one free "Standard" |
| countries | string[] | five countries |
| promo | { apply(code) => Discount \| null \| Promise } where Discount = { label, percent? \| amount? } | — (field hidden) |
| payment | ReactNode (your provider's fields) | — |
| onCheckout | (values, items) => void \| Promise<void> (throw to show the failure text; cart is cleared on success) | — |
| labels | every visible and announced string | English |
| className | panel class | — |

**Implementation:** panel slides in from the inline end (`spring.snappy`, transform only; exit `duration.base` + `ease.exit`); overlay fades. Cart rows reflow with layout animation and fade out on remove (`duration.fast`). Remove shows an inline Undo that puts the row back at its place. Quantity buttons clamp to 1–`maxQuantity`. Free-shipping bar fills with `scaleX` from the inline start (`duration.base`, `ease.enter`). Totals: subtotal − discount (+ shipping at checkout). Checkout validates on submit (required fields, email format), focuses the first error, and shows a failure alert if `onCheckout` throws. On success the confirmation check pops with `spring.playful` (success state). On each step change focus moves to the heading.
**A11y:** dialog with title and description; quantity and remove buttons name the product; every change is announced in a polite status line; fields have labels, `aria-invalid` and linked error text; delivery is a radio group in a fieldset; totals use a description list; money uses `Intl.NumberFormat`.
**Reduced motion:** panel and overlay fade only; rows do not reflow with animation; the progress bar and confirmation check fade without moving.
**RTL:** logical properties only; the panel opens from the left edge and the bar fills from the right.
**Touch:** full-width panel below 28rem; buttons are at least 32px, primary actions 44px.
**Payment:** the component never collects card data itself. Use the `payment` slot for your provider's hosted fields.
