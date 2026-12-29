"use client";

import * as React from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { distance, reduced, spring } from "@/lib/motion";

export interface SettingsProfile {
  name: string;
  email: string;
  bio?: string;
  avatarUrl?: string;
}

export interface SettingsNotifications {
  product: boolean;
  security: boolean;
  marketing: boolean;
  digest: "daily" | "weekly" | "never";
}

export interface ProfileValues {
  name: string;
  email: string;
  bio: string;
  /** File = new avatar, null = removed, undefined = unchanged. */
  avatar?: File | null;
}

export interface PasswordValues {
  current: string;
  next: string;
}

export interface SettingsLabels {
  profile: string;
  account: string;
  notifications: string;
  name: string;
  email: string;
  bio: string;
  changePhoto: string;
  removePhoto: string;
  photoHint: string;
  photoError: string;
  save: string;
  saving: string;
  saved: string;
  saveError: string;
  nameError: string;
  emailError: string;
  bioError: string;
  password: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  passwordLengthError: string;
  passwordMatchError: string;
  updatePassword: string;
  productTitle: string;
  productHint: string;
  securityTitle: string;
  securityHint: string;
  marketingTitle: string;
  marketingHint: string;
  digest: string;
  daily: string;
  weekly: string;
  never: string;
  dangerTitle: string;
  dangerHint: string;
  deleteAccount: string;
  deleteTitle: string;
  deleteDescription: string;
  deleteConfirmWord: string;
  deleteConfirmHint: string;
  cancel: string;
}

const defaultLabels: SettingsLabels = {
  profile: "Profile",
  account: "Account",
  notifications: "Notifications",
  name: "Name",
  email: "Email",
  bio: "Bio",
  changePhoto: "Change photo",
  removePhoto: "Remove",
  photoHint: "PNG or JPG, up to 2 MB.",
  photoError: "Choose an image under 2 MB.",
  save: "Save changes",
  saving: "Saving…",
  saved: "Saved",
  saveError: "Could not save. Try again.",
  nameError: "Enter your name (at least 2 characters).",
  emailError: "Enter a valid email address.",
  bioError: "Keep your bio under 200 characters.",
  password: "Password",
  currentPassword: "Current password",
  newPassword: "New password",
  confirmPassword: "Confirm new password",
  passwordLengthError: "Use at least 8 characters.",
  passwordMatchError: "Passwords do not match.",
  updatePassword: "Update password",
  productTitle: "Product updates",
  productHint: "New features and improvements.",
  securityTitle: "Security alerts",
  securityHint: "Sign-ins and changes to your account.",
  marketingTitle: "Tips and offers",
  marketingHint: "Occasional news and promotions.",
  digest: "Email digest",
  daily: "Daily",
  weekly: "Weekly",
  never: "Never",
  dangerTitle: "Delete account",
  dangerHint: "Permanently remove your account and all of its data. This cannot be undone.",
  deleteAccount: "Delete account",
  deleteTitle: "Delete your account?",
  deleteDescription: "All your data will be permanently removed.",
  deleteConfirmWord: "DELETE",
  deleteConfirmHint: "Type {word} to confirm.",
  cancel: "Cancel",
};

export interface SettingsPageProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** "tabs": horizontal tab bar. "sidebar": vertical navigation beside the content. @default "tabs" */
  variant?: "tabs" | "sidebar";
  title?: React.ReactNode;
  description?: React.ReactNode;
  profile: SettingsProfile;
  notifications?: SettingsNotifications;
  /** Called with validated values; throw to show an error. */
  onSaveProfile?: (values: ProfileValues) => void | Promise<void>;
  onChangePassword?: (values: PasswordValues) => void | Promise<void>;
  onSaveNotifications?: (values: SettingsNotifications) => void | Promise<void>;
  onDeleteAccount?: () => void | Promise<void>;
  /** Override any UI string (translations). */
  labels?: Partial<SettingsLabels>;
}

const control =
  "w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-(--duration-instant) aria-[invalid=true]:border-destructive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const primaryBtn =
  "inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const ghostBtn =
  "inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Card({ title, description, children, footer }: { title: React.ReactNode; description?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="rounded-[var(--radius)] border border-border bg-card text-card-foreground">
      <div className="flex flex-col gap-1 border-b border-border p-5">
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="p-5">{children}</div>
      {footer ? <div className="flex items-center justify-end gap-3 border-t border-border p-4">{footer}</div> : null}
    </section>
  );
}

/** Runs a save action and exposes a polite status message. */
function useSave(l: SettingsLabels) {
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const timer = React.useRef<number>(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  const run = async (fn: () => void | Promise<void>) => {
    setState("saving");
    try {
      await fn();
      setState("saved");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), 3000);
    } catch {
      setState("error");
    }
  };
  const message = state === "saving" ? l.saving : state === "saved" ? l.saved : state === "error" ? l.saveError : "";
  const status = (
    <span role="status" aria-live="polite" className={cn("text-sm", state === "error" ? "text-destructive" : "text-muted-foreground")}>
      {message}
    </span>
  );
  return { state, run, status };
}

function Switch({ checked, onChange, label, hint, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string; id: string }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div className="flex flex-col">
        <span id={`${id}-l`} className="text-sm font-medium">
          {label}
        </span>
        <span id={`${id}-d`} className="text-sm text-muted-foreground">
          {hint}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-l`}
        aria-describedby={`${id}-d`}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full bg-input p-0.5 transition-colors duration-(--duration-base) aria-checked:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span
          aria-hidden="true"
          className={cn("block size-5 rounded-full bg-background shadow-sm transition-transform duration-(--duration-base) ease-(--ease-standard)", checked && "translate-x-5 rtl:-translate-x-5")}
        />
      </button>
    </div>
  );
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

type ProfileForm = { name: string; email: string; bio: string };

function ProfilePanel({ l, profile, onSave }: { l: SettingsLabels; profile: SettingsProfile; onSave?: SettingsPageProps["onSaveProfile"] }) {
  const uid = React.useId().replace(/:/g, "");
  const schema = React.useMemo(
    () => z.object({ name: z.string().trim().min(2, l.nameError), email: z.string().trim().pipe(z.email(l.emailError)), bio: z.string().max(200, l.bioError) }),
    [l.nameError, l.emailError, l.bioError],
  );
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(schema) as unknown as Resolver<ProfileForm>,
    mode: "onTouched",
    defaultValues: { name: profile.name, email: profile.email, bio: profile.bio ?? "" },
  });
  const save = useSave(l);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const [avatar, setAvatar] = React.useState<File | null | undefined>(undefined);
  const [preview, setPreview] = React.useState<string | undefined>(profile.avatarUrl);
  const [photoError, setPhotoError] = React.useState(false);
  const name = watch("name");
  const bioLen = watch("bio")?.length ?? 0;

  React.useEffect(
    () => () => {
      if (preview && preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  const pick = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setPhotoError(true);
      return;
    }
    setPhotoError(false);
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const dirty = isDirty || avatar !== undefined;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((v) =>
        save.run(async () => {
          await onSave?.({ ...v, avatar });
          reset(v);
          setAvatar(undefined);
        }),
      )}
      className="flex flex-col gap-6"
    >
      <Card title={l.profile}>
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <span className="relative inline-flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted text-lg font-medium text-muted-foreground">
              {preview ? <img src={preview} alt="" className="size-full object-cover" /> : <span aria-hidden="true">{initials(name) || "?"}</span>}
            </span>
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <button type="button" className={ghostBtn} onClick={() => fileRef.current?.click()}>
                  {l.changePhoto}
                </button>
                {preview ? (
                  <button
                    type="button"
                    className={ghostBtn}
                    onClick={() => {
                      setPreview(undefined);
                      setAvatar(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                  >
                    {l.removePhoto}
                  </button>
                ) : null}
              </div>
              <p id={`${uid}-photo`} className={cn("text-xs", photoError ? "text-destructive" : "text-muted-foreground")}>
                {photoError ? l.photoError : l.photoHint}
              </p>
            </div>
            <input ref={fileRef} type="file" accept="image/*" aria-label={l.changePhoto} aria-describedby={`${uid}-photo`} className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id={`${uid}-name`} label={l.name} error={errors.name?.message}>
              <input id={`${uid}-name`} autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? `${uid}-name-error` : undefined} className={cn(control, "h-10")} {...register("name")} />
            </Field>
            <Field id={`${uid}-email`} label={l.email} error={errors.email?.message}>
              <input id={`${uid}-email`} type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? `${uid}-email-error` : undefined} className={cn(control, "h-10")} {...register("email")} />
            </Field>
          </div>
          <Field id={`${uid}-bio`} label={`${l.bio} (${bioLen}/200)`} error={errors.bio?.message}>
            <textarea id={`${uid}-bio`} rows={3} aria-invalid={!!errors.bio} aria-describedby={errors.bio ? `${uid}-bio-error` : undefined} className={cn(control, "resize-y py-2")} {...register("bio")} />
          </Field>
        </div>
      </Card>
      <div className="flex items-center justify-end gap-3">
        {save.status}
        <button type="submit" disabled={!dirty || save.state === "saving"} className={primaryBtn}>
          {save.state === "saving" ? l.saving : l.save}
        </button>
      </div>
    </form>
  );
}

type PasswordForm = { current: string; next: string; confirm: string };

function AccountPanel({ l, profile, onChangePassword, onDelete }: { l: SettingsLabels; profile: SettingsProfile; onChangePassword?: SettingsPageProps["onChangePassword"]; onDelete?: SettingsPageProps["onDeleteAccount"] }) {
  const uid = React.useId().replace(/:/g, "");
  const schema = React.useMemo(
    () =>
      z
        .object({ current: z.string().min(1, l.passwordLengthError), next: z.string().min(8, l.passwordLengthError), confirm: z.string() })
        .refine((v) => v.next === v.confirm, { path: ["confirm"], message: l.passwordMatchError }),
    [l.passwordLengthError, l.passwordMatchError],
  );
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PasswordForm>({ resolver: zodResolver(schema) as unknown as Resolver<PasswordForm>, mode: "onTouched", defaultValues: { current: "", next: "", confirm: "" } });
  const save = useSave(l);
  const [open, setOpen] = React.useState(false);
  const [confirm, setConfirm] = React.useState("");
  const [deleting, setDeleting] = React.useState(false);
  const ready = confirm === l.deleteConfirmWord;

  return (
    <div className="flex flex-col gap-6">
      <form
        noValidate
        onSubmit={handleSubmit((v) =>
          save.run(async () => {
            await onChangePassword?.({ current: v.current, next: v.next });
            reset();
          }),
        )}
        className="flex flex-col gap-6"
      >
        <Card title={l.password}>
          <div className="grid gap-5 sm:max-w-sm">
            <Field id={`${uid}-cur`} label={l.currentPassword} error={errors.current?.message}>
              <input id={`${uid}-cur`} type="password" autoComplete="current-password" aria-invalid={!!errors.current} aria-describedby={errors.current ? `${uid}-cur-error` : undefined} className={cn(control, "h-10")} {...register("current")} />
            </Field>
            <Field id={`${uid}-next`} label={l.newPassword} error={errors.next?.message}>
              <input id={`${uid}-next`} type="password" autoComplete="new-password" aria-invalid={!!errors.next} aria-describedby={errors.next ? `${uid}-next-error` : undefined} className={cn(control, "h-10")} {...register("next")} />
            </Field>
            <Field id={`${uid}-conf`} label={l.confirmPassword} error={errors.confirm?.message}>
              <input id={`${uid}-conf`} type="password" autoComplete="new-password" aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? `${uid}-conf-error` : undefined} className={cn(control, "h-10")} {...register("confirm")} />
            </Field>
          </div>
        </Card>
        <div className="flex items-center justify-end gap-3">
          {save.status}
          <button type="submit" disabled={!isDirty || save.state === "saving"} className={primaryBtn}>
            {l.updatePassword}
          </button>
        </div>
      </form>

      <section className="flex flex-col gap-3 rounded-[var(--radius)] border border-destructive/40 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h3 className="text-base font-semibold tracking-tight text-destructive">{l.dangerTitle}</h3>
          <p className="max-w-prose text-sm text-muted-foreground">{l.dangerHint}</p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) setConfirm("");
          }}
        >
          <DialogTrigger asChild>
            <button type="button" className="inline-flex h-9 shrink-0 items-center justify-center rounded-lg border border-destructive px-3 text-sm font-medium text-destructive transition-colors duration-(--duration-instant) hover:bg-destructive hover:text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {l.deleteAccount}
            </button>
          </DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>{l.deleteTitle}</DialogTitle>
              <DialogDescription>{l.deleteDescription}</DialogDescription>
            </DialogHeader>
            <DialogBody>
              <div className="flex flex-col gap-2">
                <label htmlFor={`${uid}-del`} className="text-sm font-medium text-foreground">
                  {l.deleteConfirmHint.replace("{word}", l.deleteConfirmWord)}
                </label>
                <input id={`${uid}-del`} autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={cn(control, "h-10")} />
                <span className="sr-only">{profile.email}</span>
              </div>
            </DialogBody>
            <DialogFooter>
                <DialogClose className={ghostBtn}>{l.cancel}</DialogClose>
                <button
                  type="button"
                  disabled={!ready || deleting}
                  onClick={async () => {
                    setDeleting(true);
                    try {
                      await onDelete?.();
                      setOpen(false);
                    } finally {
                      setDeleting(false);
                    }
                  }}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-destructive px-4 text-sm font-medium text-primary-foreground transition-opacity duration-(--duration-instant) hover:opacity-90 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {l.deleteAccount}
                </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
}

function NotificationsPanel({ l, initial, onSave }: { l: SettingsLabels; initial: SettingsNotifications; onSave?: SettingsPageProps["onSaveNotifications"] }) {
  const uid = React.useId().replace(/:/g, "");
  const [base, setBase] = React.useState(initial);
  const [v, setV] = React.useState(initial);
  const save = useSave(l);
  const dirty = JSON.stringify(v) !== JSON.stringify(base);
  const set = <K extends keyof SettingsNotifications>(k: K, val: SettingsNotifications[K]) => setV((p) => ({ ...p, [k]: val }));

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save.run(async () => {
          await onSave?.(v);
          setBase(v);
        });
      }}
      className="flex flex-col gap-6"
    >
      <Card title={l.notifications}>
        <div className="divide-y divide-border">
          <Switch id={`${uid}-p`} checked={v.product} onChange={(x) => set("product", x)} label={l.productTitle} hint={l.productHint} />
          <Switch id={`${uid}-s`} checked={v.security} onChange={(x) => set("security", x)} label={l.securityTitle} hint={l.securityHint} />
          <Switch id={`${uid}-m`} checked={v.marketing} onChange={(x) => set("marketing", x)} label={l.marketingTitle} hint={l.marketingHint} />
          <div className="flex items-center justify-between gap-4 pt-4">
            <label htmlFor={`${uid}-digest`} className="text-sm font-medium">
              {l.digest}
            </label>
            <select id={`${uid}-digest`} value={v.digest} onChange={(e) => set("digest", e.target.value as SettingsNotifications["digest"])} className={cn(control, "h-9 w-auto min-w-32")}>
              <option value="daily">{l.daily}</option>
              <option value="weekly">{l.weekly}</option>
              <option value="never">{l.never}</option>
            </select>
          </div>
        </div>
      </Card>
      <div className="flex items-center justify-end gap-3">
        {save.status}
        <button type="submit" disabled={!dirty || save.state === "saving"} className={primaryBtn}>
          {l.save}
        </button>
      </div>
    </form>
  );
}

export function SettingsPage({
  variant = "tabs",
  title = "Settings",
  description,
  profile,
  notifications = { product: true, security: true, marketing: false, digest: "weekly" },
  onSaveProfile,
  onChangePassword,
  onSaveNotifications,
  onDeleteAccount,
  labels,
  className,
  ...props
}: SettingsPageProps) {
  const l = { ...defaultLabels, ...labels };
  const id = React.useId();
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [tab, setTab] = React.useState("profile");
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr");
  const [wide, setWide] = React.useState(false);

  React.useEffect(() => {
    if (rootRef.current) setDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
    const mq = window.matchMedia("(min-width: 48rem)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const sidebar = variant === "sidebar";
  const vertical = sidebar && wide;
  const items = [
    { value: "profile", label: l.profile, icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0" },
    { value: "account", label: l.account, icon: "M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z" },
    { value: "notifications", label: l.notifications, icon: "M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7Zm4 10a2 2 0 0 0 4 0" },
  ];

  const panel = (value: string, node: React.ReactNode) => (
    <Tabs.Content value={value} asChild className="outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <motion.div
        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? reduced : spring.gentle}
      >
        {node}
      </motion.div>
    </Tabs.Content>
  );

  return (
    <div ref={rootRef} className={cn("mx-auto w-full max-w-5xl px-4 py-10 text-foreground sm:px-6", className)} {...props}>
      <header className="mb-8 flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description ? <p className="text-sm text-muted-foreground">{description}</p> : null}
      </header>
      <Tabs.Root value={tab} onValueChange={setTab} orientation={vertical ? "vertical" : "horizontal"} dir={dir} className={cn(vertical ? "grid grid-cols-[14rem_1fr] gap-10" : "flex flex-col gap-6")}>
        <Tabs.List
          aria-label={String(title)}
          className={cn(vertical ? "flex flex-col gap-1" : "flex gap-1 overflow-x-auto", !sidebar && "border-b border-border", sidebar && !vertical && "rounded-lg bg-muted p-1")}
        >
          {items.map((it) => (
            <Tabs.Trigger
              key={it.value}
              value={it.value}
              className={cn(
                "relative isolate inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-(--duration-instant) hover:text-foreground data-[state=active]:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                vertical && "justify-start",
              )}
            >
              {sidebar ? (
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d={it.icon} />
                </svg>
              ) : null}
              {it.label}
              {tab === it.value ? (
                <motion.span
                  layoutId={`${id}-indicator`}
                  transition={reducedMotion ? { duration: 0 } : spring.snappy}
                  aria-hidden="true"
                  className={cn(sidebar ? "absolute inset-0 -z-10 rounded-lg bg-muted" : "absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-primary")}
                />
              ) : null}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <div className="min-w-0">
          {panel("profile", <ProfilePanel l={l} profile={profile} onSave={onSaveProfile} />)}
          {panel("account", <AccountPanel l={l} profile={profile} onChangePassword={onChangePassword} onDelete={onDeleteAccount} />)}
          {panel("notifications", <NotificationsPanel l={l} initial={notifications} onSave={onSaveNotifications} />)}
        </div>
      </Tabs.Root>
    </div>
  );
}
