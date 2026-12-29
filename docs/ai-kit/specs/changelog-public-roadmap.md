## Pro: Changelog C — Public roadmap — `pro/changelog/public-roadmap`
Roadmap board for customers. Items sit in status columns (Planned, In progress, Shipped by default). Visitors filter by topic and vote. Built from the free Changelog (#48) and Timeline (#12) patterns.

| Prop | Type | Default |
|---|---|---|
| items | RoadmapItem[] `{ id, title, description?, status, tags?, votes?, voted?, date?, href? }` | — |
| columns | RoadmapColumn[] `{ id, label, description?, votable? }` | Planned, In progress, Shipped (not votable) |
| title / description | ReactNode | — |
| filterable | boolean (tag filter when items have tags) | true |
| locale | string (BCP 47) | browser |
| labels | { all, filter, empty, items(n), votes(n, title), voted(title), unvoted(title) } | English |
| onVote | (id, voted) => void | — |
| as | "h1"–"h4" (columns use the next level) | "h2" |

**Implementation:** 1 column on phones, 3 from `lg` (1–4 columns by `columns.length`). Items keep the order given. Vote is local state seeded by `voted`; the count is `votes` with the visitor's own vote added or removed. Cards reveal on scroll: `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8). The count bumps once on vote (`duration.base`, `ease.standard`, scale only). Cards already on screen stay put when a filter changes; new ones animate in.
**A11y:** each column is a labelled section with a list; the column count has a screen-reader label; the vote button is a toggle (`aria-pressed`) named "N votes for {title}"; a polite status line announces "Voted for …"; the colour dot is decoration, the column name is text.
**Reduced motion:** cards fade only; no count bump.
**RTL:** logical properties only; columns flow in reading direction.
**Touch:** vote button is 32px high with a 40px+ wide target.
