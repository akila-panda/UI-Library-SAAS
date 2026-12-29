## Pro: Team C — Careers / jobs — `pro/team/careers-jobs`
Open roles list. Roles are grouped by team. Visitors search by title or place and filter by team. Built from the free Team (#50) section pattern.

| Prop | Type | Default |
|---|---|---|
| jobs | Job[] `{ id, title, department, location, type?, remote?, href }` | — |
| title / description | ReactNode | — |
| labels | { search, searchPlaceholder, all, filter, results(shown, total), empty, remote } | English |
| as | "h1"–"h4" (team headings use the next level) | "h2" |

**Implementation:** search is case-insensitive over title, team and place. Team filter buttons appear when there are two or more teams. Groups keep the order teams first appear in `jobs`. Each role is one link row. Rows reveal on scroll: `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8); rows already on screen stay put when the filter changes. The arrow nudges 2px on hover and flips in RTL.
**A11y:** search field has a label; filters are toggle buttons (`aria-pressed`); a polite status line reports "5 of 12 roles"; each team is a labelled section; each row is one link whose name includes place and type; empty state is text.
**Reduced motion:** rows fade only; no arrow nudge.
**RTL:** logical properties; the arrow flips.
**Touch:** rows are at least 64px high; nudge is hover-only.
