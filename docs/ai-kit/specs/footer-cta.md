# Pro: Footer D CTA footer (`pro/footer/cta`)

**Variants:** one footer with a large call-to-action panel (headline, copy, email capture or buttons) above brand, link columns, socials and a legal row, with an optional oversized wordmark. Deps: `motion`.

**Props:** `cta: { title, description?, primary?, secondary? }` (actions: `{ label, href?, onClick? }`), `onSubscribe?: (email) => Promise<void | string>` (shows the email form), `placeholder?`, `subscribeLabel?`, `successMessage?`, `logo?`, `tagline?`, `columns: { title, links: { label, href }[] }[]`, `socials?: { label, href, icon }[]`, `legal?`, `legalLinks?`, `wordmark?`, `status?: { label, href?, tone? }`, `backToTop?` (true).

**Behaviour:** email is validated on submit (error is announced, field refocused); success replaces the form with a confirmation; "Back to top" scrolls smoothly (instant under reduced motion).

**Motion:** CTA panel and column groups reveal on first view (`spring.gentle`, `stagger.base` capped by `stagger.maxItems`); a soft glow follows the pointer on fine-pointer devices (transform only); success check reveals with clip-path.

**A11y:** `<footer>` landmark; link groups are headed lists inside `<nav aria-label="Footer">`; social links are labelled; wordmark is decorative (`aria-hidden`); status is text, not only a dot colour; form errors use `role="alert"`.

**Reduced motion:** reveals become a short fade, no pointer glow, no smooth scrolling.
