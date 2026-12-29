## Pro: Onboarding checklist — `pro/onboarding/onboarding-checklist`
Card that guides a new user through setup. Shows progress in segments, marks the next step, offers an action per step and a done state. Built from the free Stepper (#19) and Progress (#29) patterns.

| Prop | Type | Default |
|---|---|---|
| steps | ChecklistStep[] `{ id, title, description?, action?: { label, href?, onClick? } }` | — |
| title / description | ReactNode | "Get started" / — |
| completed / defaultCompleted | string[] (controlled / uncontrolled step ids) | [] |
| onCompletedChange | (ids) => void | — |
| onAllDone | () => void (once, when the last step is completed) | — |
| onDismiss | () => void (shows a dismiss button; the card is removed) | — |
| collapsible / defaultOpen | boolean | true / true |
| doneTitle / doneDescription | ReactNode | "You're all set" / — |
| labels | { progress(done, total), next, hide, show, dismiss, completed(), reopened() } | English |
| as | "h1"–"h4" | "h2" |

**Implementation:** each step is a native checkbox, so it works by click, label click or Space. The first open step gets a "Next" tag and a tinted row. Actions show only while the step is open. Progress is one segment per step; a segment fills with a `scaleX` + opacity transition (`duration.base`, `ease.enter`). The check scales in with `duration.fast`. The card reveals on scroll: `distance.reveal` + `spring.gentle`. When every step is done the heading swaps to the done state with `spring.playful` (a success state). Hiding the list removes it with no height animation; when shown again rows fade in with stagger `stagger.base` (max 8).
**A11y:** the card is a labelled section; the segments are a `progressbar` with `aria-valuenow` and a "2 of 5 done" value text; checkboxes are linked to their descriptions; a polite status line announces each change ("Invite a teammate completed. 3 of 5 done."); the toggle uses `aria-expanded`; "Next" is text.
**Reduced motion:** card and rows fade only; segments and checks fade without scaling; the done state fades.
**RTL:** logical properties only; segments fill in reading direction.
**Touch:** checkbox row is the whole label (≥ 44px with padding).
