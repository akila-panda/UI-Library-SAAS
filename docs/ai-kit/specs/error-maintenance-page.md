## Pro: Error C — Maintenance page — `pro/error/maintenance-page`
Page shown while the site is down for planned work. Says what is happening, when it ends and how far along it is, and lets visitors ask to be emailed. Built from the free 404 / Error (#49) pattern.

| Prop | Type | Default |
|---|---|---|
| title / description | ReactNode | "We'll be right back" / — |
| icon | ReactNode | wrench |
| eta | string \| Date | — |
| steps | { id, label, status: "done" \| "active" \| "pending" }[] | — |
| onSubscribe | (email) => void \| Promise<void> (shows the form; throw to show the failure text) | — |
| statusHref / statusLabel | string | — / "Status page" |
| locale | string (BCP 47) | browser |
| labels | { eta, stepsTitle, stepStatus, emailLabel, emailPlaceholder, subscribe, sending, invalid, failed, done } | English |
| as | "h1"–"h4" | "h1" |

**Implementation:** one centered column. Blocks reveal in order: `distance.reveal` + `spring.gentle`, stagger `stagger.base`. No timers or loops. Steps use a check, a ringed dot or an empty ring plus a status word. The form validates on submit; success shows a check with `spring.playful` (a success state).
**A11y:** section named by the heading; the end time is a `<time>`; the active step has `aria-current="step"`; status is text, not colour alone; the email field has a label, `aria-invalid` and a described `role="alert"` error; success is announced with `role="status"`.
**Reduced motion:** blocks fade only; the success check fades only.
**RTL:** logical properties only.
**Touch:** inputs and buttons are 40px high.
