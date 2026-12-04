"use client";

import * as React from "react";
import {
  Toaster as SonnerToaster,
  toast as sonnerToast,
  type ExternalToast,
  type ToasterProps as SonnerToasterProps,
} from "sonner";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { reduced, spring } from "@/lib/motion";

/** Logical stack position. `start` / `end` flip automatically in RTL. */
export type ToastPosition =
  | "top-start"
  | "top-center"
  | "top-end"
  | "bottom-start"
  | "bottom-center"
  | "bottom-end";

type Direction = "ltr" | "rtl";
type PhysicalPosition = NonNullable<SonnerToasterProps["position"]>;
type ClassNames = NonNullable<NonNullable<SonnerToasterProps["toastOptions"]>["classNames"]>;

const fade = { duration: reduced.duration, ease: [...reduced.ease] as [number, number, number, number] };

function readDirection(): Direction {
  return typeof document !== "undefined" && document.dir === "rtl" ? "rtl" : "ltr";
}

function toPhysical(position: ToastPosition, dir: Direction): PhysicalPosition {
  const [y, x] = position.split("-") as ["top" | "bottom", "start" | "center" | "end"];
  if (x === "center") return `${y}-center`;
  return `${y}-${(x === "start") === (dir === "ltr") ? "left" : "right"}`;
}

function useDirection(): Direction {
  const [dir, setDir] = React.useState<Direction>("ltr");
  React.useEffect(() => {
    const sync = () => setDir(readDirection());
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, []);
  return dir;
}

function usePageHidden(): boolean {
  const [hidden, setHidden] = React.useState(false);
  React.useEffect(() => {
    const sync = () => setHidden(document.hidden);
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return hidden;
}

/* ───────────────────────── icons ───────────────────────── */

function StatusIcon({ className, success = false, children }: { className: string; success?: boolean; children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
      initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
      animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={reduce ? fade : success ? spring.playful : spring.snappy}
    >
      {children}
    </motion.svg>
  );
}

const icons = {
  success: (
    <StatusIcon success className="text-chart-3">
      <circle cx="10" cy="10" r="8" />
      <path d="m6.5 10.2 2.3 2.3 4.7-5" />
    </StatusIcon>
  ),
  error: (
    <StatusIcon className="text-destructive">
      <circle cx="10" cy="10" r="8" />
      <path d="m7.5 7.5 5 5m0-5-5 5" />
    </StatusIcon>
  ),
  warning: (
    <StatusIcon className="text-chart-4">
      <path d="M10 2.8 18 16.5H2z" />
      <path d="M10 8v3.6m0 2.4v.01" />
    </StatusIcon>
  ),
  info: (
    <StatusIcon className="text-ring">
      <circle cx="10" cy="10" r="8" />
      <path d="M10 9v5m0-7.6v.01" />
    </StatusIcon>
  ),
};

/* ───────────────────────── styling ───────────────────────── */

const toasterVars = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border": "var(--border)",
  "--border-radius": "var(--radius)",
  "--gray11": "var(--muted-foreground)",
} as React.CSSProperties;

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const baseClassNames: ClassNames = {
  toast: cn("text-sm! shadow-lg! shadow-foreground/10!", focusRing),
  title: "font-medium",
  description: "text-muted-foreground!",
  actionButton: cn("rounded-md! bg-primary! text-primary-foreground! hover:bg-primary/90!", focusRing),
  cancelButton: cn("rounded-md! bg-muted! text-muted-foreground!", focusRing),
  closeButton: cn("border-border! bg-popover! text-muted-foreground! hover:text-foreground!", focusRing),
};

function mergeClassNames(base: ClassNames, extra?: ClassNames): ClassNames {
  const out: Record<string, string> = { ...(base as Record<string, string>) };
  for (const [key, value] of Object.entries(extra ?? {})) out[key] = cn(out[key], value);
  return out as ClassNames;
}

/* Sonner owns its CSS; these overrides route its timing through our tokens and stop its loops. */
const motionClasses = cn(
  "[font-family:inherit]!",
  "[&_[data-sonner-toast]]:duration-(--duration-slow)! [&_[data-sonner-toast]]:ease-(--ease-enter)!",
  "motion-reduce:[&_[data-sonner-toast]]:transition-[opacity]!",
  "motion-reduce:[&_.sonner-loading-bar]:animate-none!",
);

export interface ToasterProps
  extends Omit<SonnerToasterProps, "position" | "dir" | "icons" | "theme" | "duration" | "visibleToasts" | "closeButton"> {
  /** Where the stack sits. `start` / `end` follow the document direction. @default "bottom-end" */
  position?: ToastPosition;
  /** Auto-dismiss time in ms. Use `Infinity` to keep toasts until dismissed. @default 4000 */
  duration?: number;
  /** Toasts shown before the rest collapse behind them. @default 3 */
  visibleToasts?: number;
  /** Show a keyboard-reachable close button on each toast. @default true */
  closeButton?: boolean;
}

/** Mount once near the app root. Styled with theme tokens; stacked, swipe to dismiss. */
export function Toaster({
  position = "bottom-end",
  duration = 4000,
  visibleToasts = 3,
  closeButton = true,
  className,
  style,
  toastOptions,
  ...props
}: ToasterProps) {
  const dir = useDirection();
  const hidden = usePageHidden();

  return (
    <SonnerToaster
      theme="system"
      dir={dir}
      position={toPhysical(position, dir)}
      duration={duration}
      visibleToasts={visibleToasts}
      closeButton={closeButton}
      icons={icons}
      className={cn(motionClasses, hidden && "[&_.sonner-loading-bar]:[animation-play-state:paused]!", className)}
      style={{ ...toasterVars, ...style }}
      toastOptions={{ ...toastOptions, classNames: mergeClassNames(baseClassNames, toastOptions?.classNames) }}
      {...props}
    />
  );
}

/* ───────────────────────── toast() API ───────────────────────── */

export interface ToastOptions extends Omit<ExternalToast, "position"> {
  /** Overrides the stack position for this toast. @default Toaster position */
  position?: ToastPosition;
  /** Auto-dismiss time in ms for this toast. */
  duration?: number;
}

type Message = React.ReactNode | (() => React.ReactNode);
type PromiseInput<T> = Promise<T> | (() => Promise<T>);
type PromiseOptions<T> = Omit<NonNullable<Parameters<typeof sonnerToast.promise<T>>[1]>, "position"> & {
  /** Overrides the stack position for this toast. */
  position?: ToastPosition;
};

function resolve(options?: ToastOptions): ExternalToast | undefined {
  if (!options) return undefined;
  const { position, ...rest } = options;
  return position ? { ...rest, position: toPhysical(position, readDirection()) } : rest;
}

function base(message: Message, options?: ToastOptions) {
  return sonnerToast(message, resolve(options));
}

/**
 * `toast("Saved")`, `toast.success()`, `toast.error()`, `toast.loading()`, `toast.promise()`.
 * Pass `action: { label, onClick }` for an inline action and `position` / `duration` per toast.
 */
export const toast = Object.assign(base, {
  success: (message: Message, options?: ToastOptions) => sonnerToast.success(message, resolve(options)),
  error: (message: Message, options?: ToastOptions) => sonnerToast.error(message, resolve(options)),
  info: (message: Message, options?: ToastOptions) => sonnerToast.info(message, resolve(options)),
  warning: (message: Message, options?: ToastOptions) => sonnerToast.warning(message, resolve(options)),
  loading: (message: Message, options?: ToastOptions) => sonnerToast.loading(message, resolve(options)),
  promise: <T,>(promise: PromiseInput<T>, options?: PromiseOptions<T>) => {
    if (!options) return sonnerToast.promise(promise);
    const { position, ...rest } = options;
    return sonnerToast.promise(promise, position ? { ...rest, position: toPhysical(position, readDirection()) } : rest);
  },
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),
});
