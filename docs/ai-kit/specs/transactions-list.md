# Pro: Transactions list (`pro/transactions-list`)

**Variants:** one list grouped by day with a summary strip, search, type / category filters, expandable rows and "Load more". Deps: `motion`.

**Props:** `transactions: { id, name, amount, date, category?, status?, method?, reference?, note?, icon? }[]` (`amount` signed: negative = money out), `title?`, `description?`, `currency?` ("USD"), `locale?`, `pageSize?` (10), `hasMore?` + `onLoadMore?` (server paging; overrides client paging), `onTransactionClick?`, `emptyState?`, `loading?`.

**Behaviour:** search by name / category / reference; filter All · Money in · Money out · Pending; category select from the data; summary (in, out, net) follows the filters; row expands to show method, reference and note; day groups labelled Today / Yesterday / date via `Intl`.

**Motion:** rows stagger in (`stagger.base`, capped by `stagger.maxItems`) with `spring.snappy`; rows glide when filters change or a row expands (`layout="position"`, transform only); summary values count up once in view; expanded details fade with a small `distance.reveal` shift.

**A11y:** day groups are labelled sections with lists; each row is a disclosure button (`aria-expanded`, `aria-controls`); direction of money is stated in text, not colour alone; filters use `aria-pressed`; result count is a polite live region; search is labelled.

**Reduced motion:** no gliding, count-ups show final values, rows and details fade only.
