## Pro: Testimonials E — Social-post wall — `pro/testimonials/social-post-wall`
Masonry wall of social-post cards (author, text, optional media, date, engagement counts) with source filters and "show more". Built from the free Testimonials wall pattern (#35).

| Prop | Type | Default |
|---|---|---|
| posts | SocialPost[] `{ id, author: { name, handle, avatar?, verified? }, content, source?, date?, href?, image?, media?, likes?, replies?, shares? }` | — |
| title / description | ReactNode | — |
| columns | 1 \| 2 \| 3 \| 4 (max at wide screens; fewer on small) | 3 |
| filterable | boolean (shows source filter when 2+ sources) | true |
| allLabel | string | "All" |
| initialCount | number | 9 |
| step | number (posts added by "Show more") | initialCount |
| locale | string (BCP 47) | browser |
| metricLabels | { likes, replies, shares } | English |
| as | "h1"–"h4" | "h2" |

**Implementation:** CSS columns masonry (DOM order = reading order). Cards are `<article>`s. Reveal per card on scroll: `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8). Filter or "Show more" re-reveals the new cards. Hover lifts a card by 2px (transform only, hover devices only). Platform names are plain text; no brand logos.
**A11y:** section labelled by title; filter is a group of toggle buttons (`aria-pressed`); a polite status line reports "Showing X of Y posts"; counts have screen-reader labels; the date links to the original post when `href` is set. After "Show more", focus moves to the first new post.
**Reduced motion:** cards fade in without rising; no hover lift.
**RTL:** logical properties; columns flow in reading direction.
**Touch:** hover lift disabled.
