# Pro specs: Settings E and F (SPECS.md format)

Both meet the DEV.md quality bar: accessible, dark/light, RTL, mobile-first, `prefers-reduced-motion`. Both accept `className`, spread remaining native `<section>` props and take every user-facing string through a `labels` prop. No backend is bundled: data flows through callbacks.

---

## Pro Settings E. Notifications: `pro/settings/notifications`
Preferences matrix: notification types (in groups) by channel (email, push, in-app…), switches, an optional "pause all" master switch and an optional save bar.

**Parts:** `SettingsNotifications`

| Prop | Type | Default |
|---|---|---|
| channels | `{ id, label }[]` | required |
| groups | `{ id, title, description?, items: { id, label, description?, channels? }[] }[]` | required |
| value / defaultValue | `Record<itemId, Record<channelId, boolean>>` | `{}` |
| onValueChange | (next, change: { itemId, channelId, checked }) => void | — |
| onSave | (value) => void \| Promise<void>. When set, edits are a draft and a save bar appears | — |
| pausable | boolean | true |
| paused / defaultPaused / onPausedChange | boolean / boolean / (paused) => void | false |
| title / description | ReactNode | — |
| labels | partial label object | English |

**Motion:** groups reveal with `distance.reveal` + `spring.gentle`, stagger `stagger.base` (max 8). Switch thumb slides `duration.fast`. Save bar slides up with `spring.snappy`. Pausing dims rows with a fade.
**A11y:** each switch is `role="switch"` with `aria-checked`, named "<item> <channel>". Groups are `role="group"` with a heading. Paused disables all switches. Save result is announced in a polite live region; save errors use `role="alert"`. Channel column headers are decorative because each switch carries its channel in its name. Thumb flips in RTL.
**Reduced motion:** thumb jumps (colour fade only), no reveal travel, save bar fades.
**Responsive:** below `md` each row stacks and every switch shows its channel label beside it.

---

## Pro Settings F. API Keys: `pro/settings/api-keys`
List of API keys with create and revoke. A new key's secret is shown once with a copy button.

**Parts:** `SettingsApiKeys`

| Prop | Type | Default |
|---|---|---|
| keys | `{ id, name, last4, prefix?, createdAt, lastUsedAt?, scopes? }[]` | required |
| onCreate | ({ name, scopes }) => Promise<{ id, key }> \| { id, key }. Add the new key to `keys` yourself | — (hides create) |
| onRevoke | (id) => void \| Promise<void>. Remove the key from `keys` yourself | — (hides revoke) |
| scopes | `{ id, label, description? }[]` | none |
| maxKeys | number | — |
| locale | string (BCP 47) | user locale |
| title / description | ReactNode | — |
| labels | partial label object | English |

**Motion:** rows reveal with `distance.reveal` + `spring.gentle` (stagger, max 8). A new row and the secret panel enter with `spring.gentle`; a revoked row fades out while siblings slide up (layout). Copy button swaps to a check with `spring.playful`.
**A11y:** the list is a `<ul>`; every value has a visible label below `md`. Create form has labelled fields, errors via `aria-describedby` and `role="alert"`. Revoke is two steps (Revoke, then Confirm / Cancel) and names the key. Focus moves to the secret panel after create and to the Create button after it is dismissed; after a revoke it moves to the list heading. Copy and revoke results are announced in a polite live region. If clipboard access fails the secret stays selectable.
**Reduced motion:** no travel, no layout sliding, no pop; opacity fade only.
**Responsive:** rows stack below `md`; secret and form fill the width.
