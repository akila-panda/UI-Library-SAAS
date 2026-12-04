# Design directions: U6–U10 (research phase 2)

Paste each block under its U-prompt in `UPGRADE-PROMPTS.md` before running it.
Motion uses tokens only: duration.*, ease.*, spring.snappy/gentle/playful, stagger.base, distance.reveal.
Colours are semantic tokens only: primary, ring, muted, border, card, chart-*, destructive.

## Design direction for U6 Wavy Background:
- KEEP what already works: DPR cap 2, theme re-read via MutationObserver, seeded noise, single static draw under reduced motion. Do not rewrite these.
- ADD adaptive quality: measure frame time over a rolling window; when over budget, step down once (fewer waves, then half fps) and never step back up within the session. Expose `onQualityChange`.
- ADD static SVG fallback (same palette tokens, same wave shapes from the seeded noise) when getContext fails or before first paint, so the first frame is identical on server and client.
- CHANGE blur: apply it once on the host as a static CSS blur only when the canvas is small enough; above a pixel budget, draw with soft gradients instead of a full-canvas filter.
- ADD `interactive`: wave amplitude eases toward pointer proximity and scroll velocity (cap about 15%, spring.gentle feel), fine pointers only, off when not active.
- DROP the `fast` speed as a default look; keep it, but document it as high cost.
- SIGNATURE "settles when you stop": scroll or pointer energy decays back to the calm baseline over duration.hero, so the waves feel like water, not a toy.
- Reduced motion: one static frame, no pointer response.

## Design direction for U7 Marquee:
- ADD auto-measured loop: measure one item set and repeat just enough copies to cover 2x the container width (ResizeObserver), replacing the fixed `repeat=4`. Keep `repeat` as a minimum override. Duration is derived from distance / speed so `speed` stays consistent at any width.
- ADD `durationOnHover` as a slow-down: ease the playback rate (Web Animations `updatePlaybackRate`) over duration.base, never a hard stop. Keep pause-on-hover as the default for interactive content.
- ADD `rows` (2–3, alternating direction) and `gap`. All rows share one measurement pass.
- KEEP the existing pause button, and make it always present when content is interactive or loops longer than 5 s (WCAG 2.2.2). Focus-within pauses; reduced motion becomes a static wrapped row, not a scroll box.
- ADD `velocity` (speed follows scroll velocity, clamped, decays over duration.slow) and `draggable` (pointer drag with inertia, snaps back to autoplay after idle).
- CHANGE keyboard: duplicated copies stay aria-hidden AND inert so focus never lands in a clone.
- DROP vertical-loop extras beyond the current `up`/`down`. Do not add a 3D variant.
- SIGNATURE "breathing edges": the fade masks widen very slightly while the strip is paused, a quiet signal that it is resting.

## Design direction for U8 Gradient Text:
- ADD `variant` flow | shimmer | aurora. `shimmer` is one light sweep, not an endless loop, and replays on `trigger`. `aurora` is a slow multi-stop drift.
- ADD `trigger` always | hover | inView. For `inView` the sweep runs once with ease.enter over duration.hero. `always` keeps the existing pause when off-screen or hidden.
- ADD `pill` wrapper: badge with a 1px token gradient hairline and a trailing arrow (flips in RTL). It must render as a real link or button when interactive.
- KEEP background-position motion scoped to text only. Never apply it to large surfaces.
- ADD solid fallback colour (`primary`) and a docs note: gradient stops must keep 4.5:1 contrast against the surface in both themes. Warn in dev when any stop fails.
- CHANGE the loop: the current gradient animates continuously forever. Default to calm (long speed or one pass), since an endless shimmer on a headline competes with the copy.
- DROP rainbow defaults and glow behind text.
- SIGNATURE "single glint": one narrow highlight crosses the text and stops, then the gradient rests. It happens once per view, never in a loop.
- Reduced motion: static gradient, no sweep.

## Design direction for U9 Confetti:
- ADD presets `burst | cannons | fireworks | stars | emoji`, built from the existing options object so every preset stays a plain `ConfettiOptions` value.
- KEEP `origin: 'element'`, theme-token colours and the default of no particles under reduced motion.
- ADD a global particle cap and one shared canvas instance (`confetti.create` with `resize`), reset on unmount. Cache the resolved colour list per palette; today every call builds a probe element and a 1px canvas per colour.
- ADD `ConfettiButton` with a success morph: label cross-fades to a check that draws in (duration.base, ease.enter), then returns.
- CHANGE reduced motion from "nothing happens" to a subtle check pulse plus a polite `aria-live` message, so the success is still felt.
- DROP full-screen default bursts. Default origin is the trigger element, with a small particle count.
- SIGNATURE "from the button": particles launch out of the control's own edge in its colours, and the button label pulses once as they leave.
- Respect `respectReducedMotion` (default true). Docs mark the cost as medium.

## Design direction for U10 Border Beam:
- ADD `variant` beam | shine | trail. `shine` uses a rotating conic gradient driven by a registered `@property` angle. `trail` is a short comet with a fading tail. Keep the current transform-rotation layer as the fallback where `@property` is unsupported.
- ADD `beams` (1–2, opposite phase), `trigger` always | hover | focus, and `onAnimationComplete` for single runs.
- KEEP the mask-composite border ring and `rounded-[inherit]`: the beam must follow any border-radius exactly. Add a test with a pill and a square radius.
- CHANGE the wedge: size it from the perimeter (as today) and clamp so a tiny element never becomes a full ring.
- ADD useActive pausing, replacing the local IntersectionObserver and visibility code.
- DROP heavy bloom and outer glow by default. A beam is a hairline of light; any halo is opt-in.
- SIGNATURE "ignites on focus": on `focus` the beam does one lap at duration.hero and settles into a static primary hairline, so keyboard users see where they are.
- Reduced motion: static gradient hairline.
