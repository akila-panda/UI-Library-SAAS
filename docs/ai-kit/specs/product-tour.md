# Pro: Product tour (`pro/product-tour`)

**Variants:** one guided in-app tour: a dimmed screen with a spotlight on a target element and a step card. Deps: `motion`.

**Props:** `steps: { id, target?, title, content, side?, padding? }[]` (`target` = CSS selector, element or getter; no target = centred card), `open?` / `defaultOpen?` / `onOpenChange?`, `step?` / `defaultStep?` / `onStepChange?`, `onComplete?`, `onSkip?`, `labels?` (`next`, `back`, `skip`, `done`, `progress(n, total)`), `blockTarget?` (default true), `spotlightRadius?` (px, default 12).

**Behaviour:** target scrolls into view; spotlight and card follow it on resize and scroll; card flips to the side with room and docks to the bottom on narrow screens; Esc skips, ←/→ move between steps (swapped in RTL); focus moves into the card and returns to the opener on close.

**Motion:** the spotlight hole morphs between targets (clip-path with a fixed point count) and the card glides with `spring.gentle`; card text cross-fades with `distance.reveal`; overlay fades with `duration.base`.

**A11y:** card is a labelled `role="dialog"` with focus trap; "Step n of m" is announced politely; buttons are real buttons; the target is not clickable while the tour runs (`blockTarget`).

**Reduced motion:** the spotlight and card jump to the new step; only a short opacity fade remains.
