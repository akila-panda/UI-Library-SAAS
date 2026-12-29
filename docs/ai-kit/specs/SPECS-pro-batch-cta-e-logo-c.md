# Pro block specs (additions to SPECS.md)

## CTA E: Gradient-border card — `pro/cta/gradient-border-card`
Call-to-action card framed by a conic gradient border. Self-contained (no Magnetic Button dependency).

| Prop | Type | Default |
|---|---|---|
| eyebrow | ReactNode | — |
| title | ReactNode | — (required) |
| description | ReactNode | — |
| primary | { label: string; href: string } | — (required) |
| secondary | { label: string; href: string } | — |
| footnote | ReactNode | — |
| colors | string[] | ["var(--primary)", "var(--ring)", "var(--chart-2)"] |
| animation | "hover" \| "loop" \| "none" | "hover" |
| speed | number (s per turn) | 8 |
| thickness | "thin" \| "regular" | "regular" |
| labels | { pause: string; play: string } | English |

**Motion:** the gradient layer rotates (transform only). `hover`: turns while a fine pointer is over the card or focus is inside it. `loop`: turns continuously, with a Pause/Play button (`aria-pressed`). Both pause off-screen and in a hidden tab. Reveal on scroll: `distance.reveal`, `ease.enter`, `duration.slow`. Direction flips in RTL.
**A11y:** `<section>` labelled by its heading; links are real anchors with visible focus; gradient layers `aria-hidden`.
**Reduced motion:** gradient is static, no rotation, no Pause button; reveal is a 150 ms fade.
**Touch:** `hover` mode is static on touch.

## Logo Cloud C: Logos + stats — `pro/logo-cloud/logos-stats`
Logo grid with a stats strip underneath. Self-contained (no Marquee or Number Ticker dependency).

| Prop | Type | Default |
|---|---|---|
| eyebrow / title / description | ReactNode | — |
| logos | { name: string; logo: ReactNode; href?: string }[] | — (required) |
| stats | { value: number; label: string; prefix?: string; suffix?: string; decimals?: number }[] | — (required) |
| columns | 3 \| 4 \| 6 | 6 |
| countDuration | number (s) | 2 |
| locale | string | browser |

**Motion:** logos reveal with `stagger.base` (max 8). Logos are muted and greyscale; on hover/focus they go to full colour (`filter` + `opacity`, `duration.base`). Stats count up once on entering view, eased with `ease.enter`, formatted with `Intl.NumberFormat`.
**A11y:** list of logos; each logo's name is visible text for assistive tech (`sr-only`) and the artwork is `aria-hidden`; stats are a `<dl>`, the counter is `aria-hidden` and the final value is read from `sr-only` text. `tabular-nums`.
**Reduced motion:** final stat values shown immediately; reveal is a 150 ms fade; no hover movement.
**Touch:** hover colour effect is off on `(hover: none)`; logos stay muted.
