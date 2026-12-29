## Pro: Kanban board — `pro/kanban/kanban-board`
Board of columns and cards. Cards move by mouse drag, by keyboard, or by a column menu on each card (works on touch and with screen readers). Moves animate. No drag-and-drop library: native drag events plus `motion` layout animation.

| Prop | Type | Default |
|---|---|---|
| columns / defaultColumns | KanbanColumn[] `{ id, title, limit?, cards: KanbanCard[] }` (controlled / uncontrolled) | — |
| KanbanCard | `{ id, title, description?, tags?, assignee?, due?, priority? }` | — |
| onColumnsChange | (columns) => void | — |
| allowAdd / onAddCard | boolean / (columnId, card) => void | false |
| locale | string (BCP 47) | browser |
| labels | { board, hint, empty, addCard, cardTitle, add, cancel, overLimit, priority, move(), grabbed(), moved(), dropped(), cancelled() } | English |

**Implementation:** columns are 18rem wide and scroll sideways inside the board (snap on phones). Mouse: native drag; a 2px line shows where the card will land; dropping moves it. Keyboard: focus a card, Space picks it up, Up/Down reorder, Left/Right change column (swapped in RTL), Space drops, Escape puts it back. Menu: each card has a column select. Moves use `motion` layout animation (`layoutId` per card, `spring.snappy`, transform only). A column over its `limit` shows a warning in text and colour; moves are still allowed. Add card is an inline form (Enter adds, Escape cancels).
**A11y:** cards are focusable, named by title, described by the keyboard hint, with `aria-roledescription="sortable card"`; every move and drop is announced in a polite status region with column and position; the select works without drag; focus stays on the moved card; priority is text; the over-limit state has screen-reader text.
**Reduced motion:** no layout animation; cards jump to their place.
**RTL:** logical properties; Left/Right keys follow reading direction.
**Touch:** drag is not required; the column select is the touch path.
