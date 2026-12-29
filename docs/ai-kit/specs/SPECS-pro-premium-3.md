# Pro spec: Inbox / mail app (SPECS.md format)

Meets the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Accepts `className`, spreads remaining native `<div>` props and takes user-facing strings through `labels`.

---

## Pro Premium: Inbox: `pro/premium/inbox`
Three-pane mail app: folders, message list with search, reading pane. Star, archive, delete/restore, mark unread. One pane at a time on small screens.

**Parts:** `Inbox`

| Prop | Type | Default |
|---|---|---|
| messages / defaultMessages | `InboxMessage[]` | `[]` |
| onMessagesChange | `(messages, change) => void` | — |
| selectedId / defaultSelectedId | `string \| null` | `null` |
| onSelectedChange | `(id \| null) => void` | — |
| defaultFolder | `"inbox" \| "starred" \| "archive" \| "trash"` | `"inbox"` |
| locale | string | user locale |
| labels | partial label object | English |

`InboxMessage`: `{ id, from: { name, email }, subject, preview, body: ReactNode, date, read?, starred?, folder, labels?: string[] }` (`folder`: `inbox`, `archive`, `trash`).

**Motion:** the reading pane cross-fades with a short rise (`distance.reveal`, `ease.enter`); rows that leave fade and the rest slide up (`spring.snappy`, layout).
**A11y:** folders are a labelled `nav` of buttons (`aria-current`, unread count in the name); search field has a label; the list is a `ul` of select buttons with arrow-key movement (roving tabindex) and `aria-current` on the open message; unread is visible text, not colour only; the star is a button with `aria-pressed`; actions are named buttons; results of actions and the list count are announced in a polite live region; the reading pane is a labelled `section` that takes focus when a message opens on small screens.
**Reduced motion:** opacity only; rows do not slide.
**Responsive:** below `md` one pane at a time with a Back button; from `md` list and reading pane sit side by side.
