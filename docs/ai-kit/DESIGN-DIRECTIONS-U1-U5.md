# Design directions: U1–U5 (research phase 1)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U1 Bento Grid:
- ADD container-query layout (1 → 2 → 4 columns by container width, 16px gap, anchor first in source order). `featured` = the 2×2 anchor. Dev-only warning when spans leave a hole.
- ADD opt-in `spotlight`: one light for the whole grid that glides between cards (spring.gentle). It lights the card's hairline border, not its fill. Fine pointers only; on touch and keyboard, focus-within moves the same light.
- ADD `background` slot that mounts live only while hovered, focused or in view (useActive). First frame is static and identical on server and client.
- ADD CTA on focus-within. The whole card is one link target, with no nested interactive elements.
- CHANGE hover: drop the lift + shadow. The hairline brightens (border → ring/40) and the background scales 1.03 (duration.slow, ease.standard). The `featured` hairline is a token gradient via mask, no extra DOM.
- DROP per-card cursor glows, tilt, and any entrance beyond opacity under reduced motion.
- SIGNATURE "hairline ignition": the spotlight arrives at a card's border first, then the card's CTA label settles in at stagger.base.
- Keep colSpan/rowSpan/variant working; map them to container breakpoints.

## Design direction for U2 Magnetic Button:
- ADD `Magnetic` wrapper with `intensity`/`range`/`actionArea` aliases. Use ONE shared pointer listener per page (not one per instance), gated by useFinePointer and useActive.
- ADD stable hit area: a static outer element receives events and the visual moves inside it, so the target never runs away from the cursor.
- CHANGE the spring to spring.gentle for follow, spring.snappy for press. Cap displacement at about 8px for buttons (strength is clamped), so small buttons never feel loose.
- ADD inner highlight that follows the cursor (radial, primary/12 in dark, foreground/6 in light), clipped to the button radius.
- ADD loading state: spinner swaps in with a width-reserving slot (no layout shift), aria-busy, magnet off.
- DROP global 'cursor' mode and gooey or text-warp effects. Keep keyboard focus completely static (no magnet on focus).
- SIGNATURE "release on press": pointerdown snaps the magnet offset to 0 (spring.snappy) before the click lands, so a press always happens on a still target.
- Touch: no magnet, press scale 0.97 only. Reduced motion: no displacement, 150ms colour change.

## Design direction for U3 Aurora Background:
- ADD `variant` aurora | rays | mesh, all CSS transform/opacity layers (no per-frame blur, no WebGL). Blur is applied once on the host, never per blob.
- ADD `grain` overlay as a tiny tiled SVG noise (opacity 0.03–0.06) to stop banding. Static, never animated.
- ADD `mask` presets (radial, top, bottom) so the aurora fades into surface tokens instead of hard-edging.
- ADD `interactive`: the nearest layer drifts at most 6–8% toward the pointer (fine pointers only), eased with spring.gentle, paused via useActive.
- CHANGE light mode: separate opacity ramp and `mix-blend-mode: normal`, tuned so it reads as tint, not wash. Add a contrast note for text over it.
- DROP rotation (reads as screensaver) and any saturated rainbow default. Default palette stays primary + ring + chart tokens.
- SIGNATURE "lean toward the CTA": when the primary button in the same section is hovered or focused, the closest layer drifts about 8% toward it (duration.slow), then eases back.
- Reduced motion: static gradient, grain kept.

## Design direction for U4 Flip Words:
- ADD `width: 'max'`: measure the longest word once (hidden measurer, ResizeObserver on font load) so the container never shifts. `auto` keeps the spring.snappy width glide.
- ADD `morph` (shared letters stay and glide, only different letters swap) and `typewriter` (delete then retype, with caret). Both split by grapheme (Intl.Segmenter) and fall back to word-level for RTL/CJK.
- CHANGE a11y: keep ONE polite live region that announces only the settled word, and only when it is in view and not held. Reconcile with the SPECS line 'full list once': announce the list once on mount via sr-only, never again.
- ADD `trigger`, `onIndexChange`, `pauseOnHover`, `pauseWhenHidden` (useActive), and focus-within pause (hover-only pausing fails keyboard and touch; tap toggles pause on touch).
- ADD ReactNode words, keyed by index. Provide `getLabel` for the sr-only text.
- DROP the 3D rotateX flip as the default look. Make `slide` + blur the calm default feel; keep `flip` available.
- SIGNATURE "measured underline": a 1px primary hairline under the word glides to the new width with spring.snappy, a quiet tell that the slot was measured.
- Reduced motion: instant swap, no blur, no movement.

## Design direction for U5 Number Ticker:
- ADD animate-on-change (from previous displayed value, not from 0), with `variant: 'count' | 'odometer'`. Odometer is per-digit vertical slide; digits are independent and stagger right-to-left so the last digit lands first.
- ADD `format` via Intl.NumberFormat options (currency, percent, compact, signDisplay). Reserve width with tabular-nums and an invisible final-value sizer so nothing shifts.
- ADD `direction` and `flash`: a brief tint (chart-* for up, destructive for down) that decays over duration.slow, always paired with an arrow or sign, never colour alone.
- CHANGE SSR: render the final value on the server and on first client paint, then animate from `from` only once in view, so there is no 0 → value flash. Remove the not-in-view reset to `from` that causes it.
- CHANGE a11y: one polite live region updated on settle only, with a throttled announcement for live metrics (not every tick). Keep aria-label as the final formatted string.
- DROP long default durations for live data. Use duration.slow for changes and keep 2s only for the first count-up.
- SIGNATURE "last digit settles": odometer digits land in order with a hairline tint that fades behind them, so each update reads as a settled decision.
- Reduced motion: jump to value, flash becomes a 150ms opacity pulse.
