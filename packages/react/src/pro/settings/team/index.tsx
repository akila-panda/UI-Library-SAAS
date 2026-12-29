"use client";

import * as React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring } from "@/lib/motion";

export interface TeamRole {
  value: string;
  label: string;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  /** A `TeamRole.value`. */
  role: string;
  avatar?: string;
  /** `pending` members have been invited but not joined. */
  status?: "active" | "pending";
  /** Pre-formatted, e.g. "Active 2 hours ago". */
  lastActive?: string;
  /** Locked members (the owner) cannot change role or be removed. */
  locked?: boolean;
}

export interface SettingsTeamLabels {
  title: string;
  description: string;
  seats: (used: number, limit: number) => string;
  seatsFull: string;
  inviteTitle: string;
  emailLabel: string;
  emailPlaceholder: string;
  emailError: string;
  roleLabel: string;
  invite: string;
  inviting: string;
  invited: (email: string) => string;
  membersTitle: string;
  empty: string;
  pending: string;
  roleFor: (name: string) => string;
  resend: string;
  resent: (email: string) => string;
  remove: string;
  removeTitle: (name: string) => string;
  removeBody: string;
  removeKeep: string;
  removeConfirm: string;
  removing: string;
  genericError: string;
}

export const defaultTeamLabels: SettingsTeamLabels = {
  title: "Team members",
  description: "Invite people and manage what they can do.",
  seats: (u, l) => `${u} of ${l} seats used`,
  seatsFull: "All seats are in use. Remove a member or upgrade to invite more.",
  inviteTitle: "Invite a teammate",
  emailLabel: "Email address",
  emailPlaceholder: "name@company.com",
  emailError: "Enter a valid email address.",
  roleLabel: "Role",
  invite: "Send invite",
  inviting: "Sending…",
  invited: (e) => `Invite sent to ${e}.`,
  membersTitle: "Members",
  empty: "No members yet.",
  pending: "Invited",
  roleFor: (n) => `Role for ${n}`,
  resend: "Resend invite",
  resent: (e) => `Invite resent to ${e}.`,
  remove: "Remove",
  removeTitle: (n) => `Remove ${n}?`,
  removeBody: "They lose access right away. You can invite them again later.",
  removeKeep: "Keep member",
  removeConfirm: "Remove member",
  removing: "Removing…",
  genericError: "Something went wrong. Try again.",
};

export interface SettingsTeamProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  members: TeamMember[];
  roles: TeamRole[];
  /** Role preselected in the invite form. Defaults to the last role. */
  defaultInviteRole?: string;
  /** Total seats. Omit for unlimited. */
  seatLimit?: number;
  /** Throw to show an error under the invite form. */
  onInvite?: (email: string, role: string) => void | Promise<void>;
  /** Throw to revert the select and show an error on the row. */
  onChangeRole?: (id: string, role: string) => void | Promise<void>;
  onRemove?: (id: string) => void | Promise<void>;
  onResendInvite?: (id: string) => void | Promise<void>;
  labels?: Partial<SettingsTeamLabels>;
}

const tints = ["bg-chart-1/15", "bg-chart-2/15", "bg-chart-3/15", "bg-chart-4/15", "bg-chart-5/15"] as const;
const initials = (n: string) =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => Array.from(p)[0])
    .join("")
    .toUpperCase();

const buttonClass =
  "inline-flex h-9 items-center justify-center rounded-[var(--radius)] border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60";
const selectClass =
  "h-9 rounded-[var(--radius)] border border-input bg-background px-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60";

export function SettingsTeam({
  members,
  roles,
  defaultInviteRole,
  seatLimit,
  onInvite,
  onChangeRole,
  onRemove,
  onResendInvite,
  labels: labelProp,
  className,
  ...props
}: SettingsTeamProps) {
  const labels = { ...defaultTeamLabels, ...labelProp };
  const reduced = useReducedMotion();
  const uid = React.useId();

  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState(defaultInviteRole ?? roles[roles.length - 1]?.value ?? "");
  const [formError, setFormError] = React.useState("");
  const [inviting, setInviting] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState<Record<string, boolean>>({});
  const [rowError, setRowError] = React.useState<Record<string, string>>({});
  const [rolePending, setRolePending] = React.useState<Record<string, string>>({});
  const [removing, setRemoving] = React.useState<TeamMember | null>(null);
  const [removeError, setRemoveError] = React.useState("");

  const full = seatLimit !== undefined && members.length >= seatLimit;
  const roleLabel = (v: string) => roles.find((r) => r.value === v)?.label ?? v;
  const errMsg = (e: unknown) => (e instanceof Error && e.message ? e.message : labels.genericError);

  const withBusy = async (id: string, fn: () => void | Promise<void>) => {
    setBusy((b) => ({ ...b, [id]: true }));
    setRowError((r) => ({ ...r, [id]: "" }));
    try {
      await fn();
      return true;
    } catch (e) {
      setRowError((r) => ({ ...r, [id]: errMsg(e) }));
      return false;
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  };

  const submitInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setFormError(labels.emailError);
      setMessage("");
      return;
    }
    setFormError("");
    setInviting(true);
    try {
      await onInvite?.(value, role);
      setEmail("");
      setMessage(labels.invited(value));
    } catch (err) {
      setFormError(errMsg(err));
      setMessage("");
    } finally {
      setInviting(false);
    }
  };

  const rowMotion = reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: duration.fast, ease: ease.standard } }
    : {
        initial: { opacity: 0, y: distance.reveal },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0 },
        transition: { duration: duration.base, ease: ease.enter, layout: spring.snappy },
      };

  return (
    <section data-slot="settings-team" aria-labelledby={`${uid}-title`} className={cn("mx-auto w-full max-w-3xl", className)} {...props}>
      <header className="mb-6">
        <h2 id={`${uid}-title`} className="text-2xl font-semibold tracking-tight text-foreground">
          {labels.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{labels.description}</p>
      </header>

      <div className="rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">{labels.inviteTitle}</h3>
          {seatLimit !== undefined && <p className="text-sm tabular-nums text-muted-foreground">{labels.seats(members.length, seatLimit)}</p>}
        </div>
        <form noValidate onSubmit={submitInvite}>
          <fieldset disabled={full || inviting} className="m-0 min-w-0 border-0 p-0">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
              <div className="grid gap-1.5">
                <label htmlFor={`${uid}-email`} className="text-sm font-medium text-foreground">
                  {labels.emailLabel}
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={labels.emailPlaceholder}
                  aria-invalid={!!formError}
                  aria-describedby={`${uid}-form-error`}
                  className="h-9 w-full rounded-[var(--radius)] border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring aria-[invalid=true]:border-destructive disabled:opacity-60"
                />
              </div>
              <div className="grid gap-1.5">
                <label htmlFor={`${uid}-role`} className="text-sm font-medium text-foreground">
                  {labels.roleLabel}
                </label>
                <select id={`${uid}-role`} value={role} onChange={(e) => setRole(e.target.value)} className={selectClass}>
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid items-end">
                <button
                  type="submit"
                  aria-busy={inviting}
                  className="inline-flex h-9 items-center justify-center rounded-[var(--radius)] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
                >
                  {inviting ? labels.inviting : labels.invite}
                </button>
              </div>
            </div>
          </fieldset>
          {/* Reserved line so errors and confirmations never shift the layout. */}
          <p id={`${uid}-form-error`} aria-live="polite" className={cn("mt-2 min-h-5 text-sm leading-5", formError ? "text-destructive" : "text-muted-foreground")}>
            {formError || message || (full ? labels.seatsFull : "")}
          </p>
        </form>
      </div>

      <div className="mt-6 rounded-[var(--radius)] border border-border bg-card text-card-foreground">
        <h3 className="border-b border-border px-6 py-4 text-sm font-semibold text-foreground">{labels.membersTitle}</h3>
        {members.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-muted-foreground">{labels.empty}</p>
        ) : (
          <ul className="m-0 list-none p-0">
            <AnimatePresence initial={false} mode="popLayout">
              {members.map((m, i) => {
                const pending = m.status === "pending";
                const isBusy = !!busy[m.id];
                const shownRole = rolePending[m.id] ?? m.role;
                return (
                  <motion.li
                    key={m.id}
                    layout={reduced ? false : "position"}
                    {...rowMotion}
                    aria-busy={isBusy || undefined}
                    className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-border px-6 py-4 last:border-0"
                  >
                    <div className="flex min-w-0 flex-1 basis-56 items-center gap-3">
                      {m.avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.avatar} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                      ) : (
                        <span aria-hidden className={cn("grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-foreground/70", tints[i % tints.length])}>
                          {initials(m.name)}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                          <span className="truncate">{m.name}</span>
                          {pending && <span className="rounded-full bg-chart-4/20 px-2 py-0.5 text-xs font-medium text-foreground">{labels.pending}</span>}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">{m.email}</p>
                        {m.lastActive && !pending && <p className="text-xs text-muted-foreground">{m.lastActive}</p>}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {m.locked ? (
                        <span className="px-2 text-sm text-muted-foreground">{roleLabel(m.role)}</span>
                      ) : (
                        <select
                          aria-label={labels.roleFor(m.name)}
                          value={shownRole}
                          disabled={isBusy}
                          onChange={async (e) => {
                            const next = e.target.value;
                            setRolePending((r) => ({ ...r, [m.id]: next }));
                            await withBusy(m.id, () => onChangeRole?.(m.id, next));
                            setRolePending(({ [m.id]: _drop, ...rest }) => rest);
                          }}
                          className={selectClass}
                        >
                          {roles.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      )}
                      {pending && onResendInvite && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={async () => {
                            if (await withBusy(m.id, () => onResendInvite(m.id))) setMessage(labels.resent(m.email));
                          }}
                          className={buttonClass}
                        >
                          {labels.resend}
                        </button>
                      )}
                      {!m.locked && onRemove && (
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`${labels.remove} ${m.name}`}
                          onClick={() => {
                            setRemoveError("");
                            setRemoving(m);
                          }}
                          className={cn(buttonClass, "text-destructive")}
                        >
                          {labels.remove}
                        </button>
                      )}
                    </div>
                    {rowError[m.id] && (
                      <p role="alert" className="basis-full text-sm text-destructive">
                        {rowError[m.id]}
                      </p>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <AlertDialog.Root open={!!removing} onOpenChange={(o) => !o && !busy[removing?.id ?? ""] && setRemoving(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-(--duration-base) ease-(--ease-enter)" />
          <AlertDialog.Content className="fixed start-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius)] border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-(--duration-base) ease-(--ease-enter) rtl:translate-x-1/2">
            <AlertDialog.Title className="text-lg font-semibold">{removing ? labels.removeTitle(removing.name) : ""}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">{labels.removeBody}</AlertDialog.Description>
            <p role="alert" className="mt-3 min-h-5 text-sm leading-5 text-destructive">
              {removeError}
            </p>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel disabled={!!(removing && busy[removing.id])} className={buttonClass}>
                {labels.removeKeep}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                disabled={!!(removing && busy[removing.id])}
                aria-busy={!!(removing && busy[removing.id])}
                onClick={async (e) => {
                  e.preventDefault();
                  if (!removing) return;
                  setRemoveError("");
                  const target = removing;
                  setBusy((b) => ({ ...b, [target.id]: true }));
                  try {
                    await onRemove?.(target.id);
                    setRemoving(null);
                  } catch (err) {
                    setRemoveError(errMsg(err));
                  } finally {
                    setBusy((b) => ({ ...b, [target.id]: false }));
                  }
                }}
                className="inline-flex h-9 items-center justify-center rounded-[var(--radius)] bg-destructive px-4 text-sm font-medium text-background transition-colors duration-(--duration-instant) hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              >
                {removing && busy[removing.id] ? labels.removing : labels.removeConfirm}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>
  );
}
