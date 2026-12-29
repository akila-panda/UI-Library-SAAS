# Pro spec: Blog post (SPECS.md format)

Meets the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Accepts `className`, spreads remaining native `<div>` props and takes user-facing strings through `labels`.

---

## Pro Premium: Blog Post: `pro/premium/blog-post`
Article page: header with meta, cover, styled prose body, reading-progress bar, "on this page" table of contents with scroll-spy, tags, copy-link, author card and related posts.

**Parts:** `BlogPost`

| Prop | Type | Default |
|---|---|---|
| title | ReactNode | required |
| excerpt | ReactNode | — |
| category | string | — |
| date | Date \| string \| number | required |
| readingMinutes | number | measured from the body after mount |
| author | `{ name, role?, bio?, avatar?: { src, alt? } }` | required |
| cover / coverVisual / coverCaption | `{ src, alt, width?, height? }` / ReactNode / ReactNode | — |
| children | the article body (plain HTML elements) | required |
| toc | `{ id, title, level?: 2 \| 3 }[]` or `false` | built from the body's `h2` / `h3` |
| tags | string[] | — |
| shareUrl | string | current URL |
| related | `{ title, href, excerpt?, category?, date? }[]` | — |
| locale | string (BCP 47) | user locale |
| labels | partial label object | English |

**Motion:** the header reveals (`distance.reveal`, `spring.gentle`, stagger `stagger.base`). A thin bar at the top fills with reading progress (`scaleX`). The active table-of-contents entry changes colour. Related cards lift their border colour on hover.
**A11y:** one `h1`; the body is a normal flow of headings; the table of contents is a `nav` with `aria-current="location"` on the active link; on small screens it is a `details` disclosure. Headings get `scroll-margin` so anchors are not hidden. Date is a `<time>`. Copy-link result is announced in a polite live region. The progress bar is `aria-hidden`. Anchor jumps are instant (no smooth scrolling).
**Reduced motion:** no progress bar, no travel; the header fades in.
**Responsive:** one column; from `lg` the table of contents becomes a sticky side column.
