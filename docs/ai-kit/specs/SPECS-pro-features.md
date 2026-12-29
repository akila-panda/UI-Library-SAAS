# Pro specs: Features C and D (SPECS.md format)

All components meet the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. All accept `className` and spread remaining native `<section>` props.

---

## Pro Features C. Tabs + Screenshots: `pro/features/tabs-screenshots`
Section with a tab strip. Each tab shows copy (title, description, bullets, action) next to a framed screenshot.

**Parts:** `FeaturesTabs` (single export; the frame and tab strip are internal)

| Prop | Type | Default |
|---|---|---|
| tabs | `{ id, label, icon?, title, description, bullets?, image?: { src, alt, width?, height? }, visual?, visualLabel?, action? }[]` | required |
| title / description | ReactNode | — |
| value / defaultValue | string | first tab |
| onValueChange | (id: string) => void | — |
| tabsLabel | string | "Features" |
| aspectRatio | string (CSS) | "16 / 10" |
| frame | "browser" \| "none" | "browser" |

**Motion:** active pill slides between tabs (layout, `spring.snappy`). Panel content leaves with an opacity fade, then enters with `distance.reveal` travel in the direction of the tab change (flips in RTL). Bullets stagger `stagger.base` (max 8).
**A11y:** WAI-ARIA tabs: `tablist` / `tab` / `tabpanel`, roving tabindex, ←/→ (flipped in RTL), Home, End, automatic activation. One shared labelled `tabpanel`. `image.alt` required; `visual` is `role="img"` when `visualLabel` is set, otherwise `aria-hidden`.
**Reduced motion:** no travel, no pill slide; opacity fade only. Tab strip scrolls without smooth scrolling.
**Responsive:** tab strip scrolls sideways on narrow screens and keeps the active tab in view; panel stacks (copy above, screenshot below).

---

## Pro Features D. Sticky Scroll Story: `pro/features/sticky-story`
Steps scroll on one side while a visual stays pinned on the other and changes with the step in view. Normal scrolling, no scroll-jacking.

**Parts:** `FeaturesStickyStory`

| Prop | Type | Default |
|---|---|---|
| steps | `{ id, eyebrow?, title, description, bullets?, image?, visual?, visualLabel? }[]` | required |
| title / description | ReactNode | — |
| stickyTop | number \| string | 96 |
| visualSide | "start" \| "end" | "end" |
| aspectRatio | string (CSS) | "4 / 3" |
| onStepChange | (id: string) => void | — |

**Motion:** a step becomes active when it crosses the middle band of the viewport. The pinned visual crossfades with a small scale (`spring.gentle`). A rail fills with scroll progress (`scaleY`); step dots change colour.
**A11y:** steps are an ordered list in reading order. The pinned visual is `role="img"` with its label (`image.alt` or `visualLabel`), or `aria-hidden` when it has none. Only one copy of a visual is mounted: pinned from `lg`, inline below.
**Reduced motion:** no rail fill, no scale; the visual changes with an opacity fade only.
**Responsive:** below `lg` there is no pinning: each step shows its visual inline.
