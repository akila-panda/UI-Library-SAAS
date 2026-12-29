# Pro: Auth D Multi-step onboarding (`pro/auth/onboarding`)

**Variants:** one flow, 4 steps: Account → Workspace → Goals → Invite team → Done. Deps: `motion`, `react-hook-form`, `zod`.

**Props:** `onComplete?: (data) => Promise<void | string>`, `onStepChange?`, `goals?: { id, label, description? }[]`, `teamSizes?: string[]`, `slugPrefix?: string`, `maxInvites?: number` (5), `logo?`, `initialStep?`, `copy?` overrides.

**Motion:** stepper connectors fill with `scaleX` (`spring.snappy`); panes slide ±`distance.reveal` (mirrored in RTL) with `AnimatePresence mode="wait"`; goal cards and size options scale-press feedback via colour only; done-state check reveals with clip-path.

**A11y:** progress is an ordered list with `aria-current="step"`; each step change focuses the step heading and announces "Step n of 4" in a polite live region; per-step validation on Next focuses the first invalid field; goal cards are checkbox inputs; team size is a radio group; invites have labelled remove buttons; Back keeps entered data.

**Reduced motion:** slides become a short fade, connectors snap.
