# Design directions: U36–U37 (research phase 8)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U36 Features:
- ADD `variant: 'tabs'`: real tablist/tab/tabpanel roles, arrow keys move between tabs, Tab moves into the panel, sliding indicator (spring.snappy), direction-aware panel transition (forward one way, back the other, mirrored in RTL). Optional auto-tour with a progress hairline that stops on any interaction and never runs under reduced motion. On phones tabs become stacked sections, copy first.
- ADD `variant: 'sticky-story'`: left steps highlight as their section crosses the 40% line (one IntersectionObserver), right visual cross-fades (duration.base). The visual is the sticky element, the steps are normal flow; on mobile it degrades to a plain stacked list. This is the highest-risk variant, so keep it optional and off by default.
- ADD icon grid with hover spotlight: one pointer-tracked light writes two CSS variables, lights the card hairline (not the fill), fine pointers only; keyboard focus-within lights the same hairline. Bento variant composes the upgraded Bento Grid (`featured` = 2×2 anchor).
- ADD per-feature `link` (whole card is one link target, arrow nudges 2px on hover/focus, mirrored in RTL) and `badge` ("New", text not colour alone). Keep every item to title, one or two lines, one visual; four to six items by default, and a dev-only warning above eight.
- CHANGE visuals: prefer real screenshots with reserved aspect ratio, `alt` that says what the screen shows (or empty when the copy already does); never mix icon and screenshot styles in one section.
- SIGNATURE "indicator carries the story": the tab/step indicator glides to the new item while the visual's hairline border brightens to ring/40 once.
- Reduced motion: no slide, no sticky cross-fade motion (opacity only), spotlight static.

## Design direction for U37 FAQ:
- ADD `type: 'single' | 'multiple'` (default single, collapsible), real button triggers with aria-expanded/aria-controls, Home/End and arrow keys between triggers, optional "Expand all / Collapse all" when type is multiple. Answers are in the server HTML (not rendered only after a click), hidden with `hidden` when closed so their links leave the tab order.
- CHANGE height animation: grid-template-rows 0fr → 1fr (or `interpolate-size: allow-keywords` where supported) with spring.gentle-equivalent timing; plus→minus icon morph (rotate one bar, duration.base). Keep the existing LayoutGroup sibling slide only if it matches the CSS-grid timing.
- ADD deep links: `#question-slug` opens that item on load and on hashchange, scrolls it into view with `scroll-margin-top`, moves focus to the trigger; each item has a copy-link button (announced, shows "Copied" for 1.5s). Slugs from ids, stable across renders.
- ADD search filter with highlighted matches (mark text, no layout shift), result count in a polite live region, empty result state with a clear-search action; category tabs (real tabs) that combine with search. Matches inside closed answers auto-open only the first hit.
- ADD "Still have questions?" contact card slot and an optional FAQPage JSON-LD output generated from the same array as the visible text (answers identical, plain text only). Treat rich-result eligibility as unverified; confirm current Google rules before promising it.
- SIGNATURE "answer unfolds from its question": the open item's hairline border brightens to ring/40 and the question text settles to foreground while the others dim slightly (duration.base).
- Reduced motion: instant open/close, no icon morph.
