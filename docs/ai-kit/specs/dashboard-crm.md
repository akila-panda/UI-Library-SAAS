# Pro: Dashboard D CRM (`pro/dashboard/crm`)

**Variants:** one page with two views, Pipeline (board) and List (table). **Uses:** KPI cards, board columns, data table, activity feed (all built in). Deps: `motion`.

**Props:** `title`, `description?`, `actions?`, `stages: { id, label }[]`, `deals: { id, title, company, value, stage, owner, due? }[]`, `kpis?: { id, label, value, format?, change? }[]` (derived from deals when omitted), `activity?: { id, text, time }[]`, `currency?` ("USD"), `locale?`, `view?`/`defaultView?` ("pipeline" | "list"), `onDealMove?: (deal, toStage) => void`, `onDealClick?: (deal) => void`, `emptyState?`, `loading?`.

**Behaviour:** drag a card to another column (pointer) or use the card's "Move to" select (keyboard, touch, screen readers); columns show count and total; list view has search and a stage filter; moves are announced in a polite live region.

**Motion:** cards animate between columns with a shared layout transition (`spring.snappy`); drop target tints with a colour fade; KPI values count up once in view; panels and rows stagger in (`stagger.base`, capped by `stagger.maxItems`).

**A11y:** each column is a labelled list; every card has a native select for moving; drag is an enhancement only; the view switch uses `aria-pressed`; table has `scope` headers; search input is labelled.

**Reduced motion:** layout moves become instant, count-ups show final values, panels fade without movement.
