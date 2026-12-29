# Pro: Notification centre (`pro/notification-centre`)

**Variants:** `popover` (bell button with unread badge opening a panel) and `inline` (the same panel in the page). Deps: `motion`, `@radix-ui/react-popover`.

**Props:** `notifications: { id, title, body?, time, read?, type?, icon?, actions?: { id, label }[] }[]`, `variant?` ("popover"), `open?` / `defaultOpen?` / `onOpenChange?` (popover), `onMarkRead?(id, read)`, `onMarkAllRead?()`, `onDismiss?(id)`, `onAction?(notification, actionId)`, `onNotificationClick?(n)`, `title?`, `locale?`, `maxHeight?` (px, 420), `emptyState?`.

**Behaviour:** All / Unread filter; "Mark all as read"; each item can be marked read / unread or dismissed; items grouped Today / Earlier; times via `Intl.RelativeTimeFormat`; the bell shows the unread count (9+); state updates optimistically and fires callbacks.

**Motion:** panel scales from the bell (CSS, token durations); items stagger in on open (`stagger.base`, capped); dismissed items fade and slide out while the rest glide up (`layout="position"`); the unread dot scales out; the badge pops when the count changes.

**A11y:** bell has `aria-label` with the unread count; panel is a labelled region; filter uses `aria-pressed`; item actions are real buttons named with the item title; unread state is text ("Unread"), not only a dot; arrow keys move between items; Esc closes the popover and returns focus; changes announced politely.

**Reduced motion:** no scale / slide; fades only; badge pop removed.
