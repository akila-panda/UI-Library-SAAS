"use client";

import * as React from "react";
import { AnimatePresence, animate, motion, useMotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, spring } from "@/lib/motion";
import { AnimatedButton } from "@/components/ui/animated-button";
import { ParticleBurst } from "@/components/ui/click-effect-buttons";
import type { AnimatedButtonProps, ButtonStatus } from "@/components/ui/animated-button";

/* ── Shared parts ─────────────────────────────────────────────────────────── */

type Base = Omit<AnimatedButtonProps, "children" | "action" | "status" | "loading" | "value" | "onCopy">;

/** Swaps content by key: old content leaves up and blurred, new arrives from below. Width glides. */
export function Swap({ k, children, direction = 1, className }: { k: React.Key; children: React.ReactNode; direction?: 1 | -1; className?: string }) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.span layout={!reduce} transition={spring.snappy} className={cn("relative inline-flex items-center", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={k}
          className="inline-flex items-center gap-2 whitespace-nowrap"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 * direction, filter: "blur(4px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: duration.base, ease: ease.enter } }}
          exit={reduce ? { opacity: 0, transition: { duration: duration.fast } } : { opacity: 0, y: -8 * direction, filter: "blur(4px)", transition: { duration: duration.fast, ease: ease.exit } }}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}

const Icon = ({ d, className, fill = "none" }: { d: string; className?: string; fill?: string }) => (
  <svg viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={cn("size-4 shrink-0", className)} aria-hidden="true">
    <path d={d} />
  </svg>
);

const P = {
  copy: "M9 9h10v10H9zM5 15V5h10",
  check: "M5 12.5l4.5 4.5L19 7.5",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  plus: "M12 5v14M5 12h14",
  send: "M4 12l16-8-6 16-2.5-6.5z",
  cart: "M3 4h2l2.4 11h10.2L20 7H6.2M9 20h.01M17 20h.01",
  bookmark: "M6 4h12v16l-6-4-6 4z",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function useReset(ms: number) {
  const t = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(t.current), []);
  return (fn: () => void) => {
    clearTimeout(t.current);
    t.current = setTimeout(fn, ms);
  };
}

/* ── 1. Copy ──────────────────────────────────────────────────────────────── */

export interface CopyButtonProps extends Base {
  /** Text written to the clipboard. */
  value: string;
  label?: React.ReactNode;
  copiedLabel?: React.ReactNode;
  onCopy?: (value: string) => void;
}

export function CopyButton({ value, label = "Copy", copiedLabel = "Copied", onCopy, variant = "outline", ...props }: CopyButtonProps) {
  return (
    <AnimatedButton
      variant={variant}
      iconStart={<Icon d={P.copy} />}
      successLabel={copiedLabel}
      statusMessages={{ success: "Copied to clipboard" }}
      action={async () => {
        await navigator.clipboard.writeText(value);
        onCopy?.(value);
      }}
      {...props}
    >
      {label}
    </AnimatedButton>
  );
}

/* ── 2. Confirm (two-step) ────────────────────────────────────────────────── */

export interface ConfirmButtonProps extends Base {
  children: React.ReactNode;
  /** Label shown after the first click. */
  confirmLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
  /** Ms the armed state waits for the second click. @default 3000 */
  timeout?: number;
  action: () => unknown | Promise<unknown>;
}

export function ConfirmButton({ children, confirmLabel = "Click again to confirm", successLabel = "Done", timeout = 3000, action, variant = "outline", className, onClick, ...props }: ConfirmButtonProps) {
  const [armed, setArmed] = React.useState(false);
  const later = useReset(timeout);
  return (
    <AnimatedButton
      variant={variant}
      data-armed={armed || undefined}
      className={cn("data-[armed]:border-transparent data-[armed]:bg-destructive data-[armed]:text-white data-[armed]:hover:bg-destructive/90", className)}
      successLabel={successLabel}
      iconStart={<Icon d={P.trash} />}
      action={
        armed
          ? async () => {
              setArmed(false);
              await action();
            }
          : undefined
      }
      onClick={(e) => {
        onClick?.(e);
        if (!armed) {
          setArmed(true);
          later(() => setArmed(false));
        }
      }}
      {...props}
    >
      <Swap k={armed ? "armed" : "idle"}>{armed ? confirmLabel : children}</Swap>
    </AnimatedButton>
  );
}

/* ── 3. Follow ────────────────────────────────────────────────────────────── */

export interface ToggleProps extends Base {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
}

function useToggle({ pressed, defaultPressed = false, onPressedChange }: ToggleProps) {
  const [inner, setInner] = React.useState(defaultPressed);
  const on = pressed ?? inner;
  const toggle = () => {
    setInner(!on);
    onPressedChange?.(!on);
  };
  return [on, toggle] as const;
}

export function FollowButton({ pressed, defaultPressed, onPressedChange, variant, className, onClick, ...props }: ToggleProps) {
  const [on, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const [hover, setHover] = React.useState(false);
  const k = !on ? "follow" : hover ? "unfollow" : "following";
  return (
    <AnimatedButton
      variant={variant ?? (on ? "outline" : "primary")}
      aria-pressed={on}
      className={cn("min-w-28", on && hover && "text-destructive", className)}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onClick={(e) => {
        onClick?.(e);
        toggle();
        setHover(false);
      }}
      {...props}
    >
      <Swap k={k}>
        {k === "follow" && (
          <>
            <Icon d={P.plus} /> Follow
          </>
        )}
        {k === "following" && (
          <>
            <Icon d={P.check} /> Following
          </>
        )}
        {k === "unfollow" && "Unfollow"}
      </Swap>
    </AnimatedButton>
  );
}

/* ── 4. Like (heart pop, burst, rolling count) ────────────────────────────── */

export interface LikeButtonProps extends ToggleProps {
  /** Count before the user's own like. */
  count?: number;
}

export function LikeButton({ count, pressed, defaultPressed, onPressedChange, variant = "outline", className, onClick, ...props }: LikeButtonProps) {
  const [on, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const reduce = usePrefersReducedMotion();
  const total = count === undefined ? undefined : count + (on ? 1 : 0);
  const [bursts, setBursts] = React.useState(0);
  return (
    <AnimatedButton
      variant={variant}
      aria-pressed={on}
      aria-label={on ? "Unlike" : "Like"}
      className={cn(on && "text-rose-500", className)}
      onClick={(e) => {
        onClick?.(e);
        if (!on) setBursts((n) => n + 1);
        toggle();
      }}
      {...props}
    >
      <motion.span
        className="relative inline-flex"
        initial={false}
        animate={reduce ? { scale: 1 } : on ? { scale: [1, 1.3, 1] } : { scale: [1, 0.85, 1] }}
        transition={{ duration: duration.slow, times: [0, 0.4, 1], ease: ["easeOut", [0.34, 1.56, 0.64, 1]] }}
      >
        <Icon d={P.heart} fill={on ? "currentColor" : "none"} />
        <ParticleBurst trigger={on && bursts} radius={22} />
      </motion.span>
      {total !== undefined && (
        <span className="tabular-nums">
          <Swap k={total} direction={on ? 1 : -1}>
            {total}
          </Swap>
        </span>
      )}
    </AnimatedButton>
  );
}

/* ── 5. Download / progress ───────────────────────────────────────────────── */

export interface ProgressButtonProps extends Base {
  children: React.ReactNode;
  /** Work that reports progress from 0 to 1. */
  action: (report: (progress: number) => void) => Promise<unknown>;
  successLabel?: React.ReactNode;
}

export function ProgressButton({ children, action, successLabel = "Done", variant = "outline", ...props }: ProgressButtonProps) {
  const [status, setStatus] = React.useState<ButtonStatus>("idle");
  const [pct, setPct] = React.useState(0);
  const fill = useMotionValue(0);
  const later = useReset(1800);
  const run = async () => {
    if (status === "loading") return;
    setStatus("loading");
    fill.set(0);
    setPct(0);
    try {
      await action((p) => {
        const v = Math.min(1, Math.max(0, p));
        setPct(Math.round(v * 100));
        animate(fill, v, { duration: duration.base, ease: ease.standard });
      });
      setStatus("success");
    } catch {
      setStatus("error");
    }
    animate(fill, 0, { duration: duration.slow, ease: ease.exit, delay: duration.base });
    later(() => setStatus("idle"));
  };
  return (
    <AnimatedButton
      variant={variant}
      status={status === "loading" ? "idle" : status}
      aria-busy={status === "loading" || undefined}
      successLabel={successLabel}
      iconStart={status === "idle" ? <Icon d={P.download} /> : undefined}
      overlay={<motion.span className="absolute inset-0 origin-left bg-current opacity-15 rtl:origin-right" style={{ scaleX: fill }} />}
      onClick={() => void run()}
      {...props}
    >
      <Swap k={status === "loading" ? "p" : "idle"}>
        {status === "loading" ? <span className="min-w-[4ch] text-center tabular-nums">{pct}%</span> : children}
      </Swap>
    </AnimatedButton>
  );
}

/* ── 6. Countdown (resend code) ───────────────────────────────────────────── */

export interface CountdownButtonProps extends Base {
  children: React.ReactNode;
  /** Seconds to wait before the button can be pressed again. @default 30 */
  seconds?: number;
  action?: () => unknown | Promise<unknown>;
  /** Label while waiting. Receives the seconds left. */
  waitingLabel?: (left: number) => React.ReactNode;
}

export function CountdownButton({ children, seconds = 30, action, waitingLabel = (n) => <>Resend in {n}s</>, variant = "ghost", disabled, onClick, ...props }: CountdownButtonProps) {
  const [left, setLeft] = React.useState(0);
  React.useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <AnimatedButton
      variant={variant}
      disabled={disabled || left > 0}
      onClick={async (e) => {
        onClick?.(e);
        await action?.();
        setLeft(seconds);
      }}
      {...props}
    >
      <Swap k={left > 0 ? "wait" : "idle"}>
        {left > 0 ? <span className="tabular-nums">{waitingLabel(left)}</span> : children}
      </Swap>
    </AnimatedButton>
  );
}

/* ── 7. Send (plane flies out, comes back) ────────────────────────────────── */

export interface SendButtonProps extends Base {
  children?: React.ReactNode;
  sentLabel?: React.ReactNode;
  action?: () => unknown | Promise<unknown>;
}

export function SendButton({ children = "Send", sentLabel = "Sent", action, variant = "primary", ...props }: SendButtonProps) {
  const [phase, setPhase] = React.useState<"idle" | "flying" | "sent">("idle");
  const reduce = usePrefersReducedMotion();
  const later = useReset(1800);
  return (
    <AnimatedButton
      variant={variant}
      aria-busy={phase === "flying" || undefined}
      onClick={async () => {
        if (phase !== "idle") return;
        setPhase("flying");
        await Promise.all([action?.(), wait(reduce ? 0 : 450)]);
        setPhase("sent");
        later(() => setPhase("idle"));
      }}
      statusMessages={{ success: "Sent" }}
      {...props}
    >
      <span className="relative inline-flex size-4">
        <AnimatePresence initial={false}>
          {phase !== "sent" && (
            <motion.span
              key="plane"
              className="absolute inset-0 inline-flex"
              initial={reduce ? { opacity: 0 } : { x: -14, y: 14, opacity: 0 }}
              animate={phase === "flying" && !reduce ? { x: 22, y: -22, opacity: 0, transition: { duration: duration.slow, ease: ease.exit } } : { x: 0, y: 0, opacity: 1, transition: spring.snappy }}
              exit={{ opacity: 0, transition: { duration: 0 } }}
            >
              <Icon d={P.send} />
            </motion.span>
          )}
          {phase === "sent" && (
            <motion.span key="check" className="absolute inset-0 inline-flex" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1, transition: spring.snappy }} exit={{ opacity: 0, transition: { duration: duration.fast } }}>
              <Icon d={P.check} />
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <Swap k={phase === "sent" ? "sent" : "idle"}>{phase === "sent" ? sentLabel : phase === "flying" ? "Sending" : children}</Swap>
      <span className="sr-only" aria-live="polite">
        {phase === "sent" ? "Sent" : ""}
      </span>
    </AnimatedButton>
  );
}

/* ── 8. Add to cart (badge pops, count rolls) ─────────────────────────────── */

export interface AddToCartButtonProps extends Base {
  /** Items already in the cart. */
  count?: number;
  onAdd?: () => void;
  children?: React.ReactNode;
  addedLabel?: React.ReactNode;
}

export function AddToCartButton({ count: initial = 0, onAdd, children = "Add to cart", addedLabel = "Added", variant = "solid", ...props }: AddToCartButtonProps) {
  const [count, setCount] = React.useState(initial);
  const [added, setAdded] = React.useState(false);
  const later = useReset(1400);
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton
      variant={variant}
      onClick={() => {
        setCount((c) => c + 1);
        setAdded(true);
        onAdd?.();
        later(() => setAdded(false));
      }}
      {...props}
    >
      <motion.span key={count} className="relative inline-flex" initial={reduce ? false : { rotate: -12, y: -2 }} animate={{ rotate: 0, y: 0 }} transition={spring.playful}>
        <Icon d={P.cart} />
        {count > 0 && (
          <span className="absolute -top-2 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none text-primary-foreground tabular-nums">
            <Swap k={count}>{count}</Swap>
          </span>
        )}
      </motion.span>
      <Swap k={added ? "added" : "idle"}>{added ? addedLabel : children}</Swap>
      <span className="sr-only" aria-live="polite">
        {added ? `Added. ${count} in cart` : ""}
      </span>
    </AnimatedButton>
  );
}

/* ── 9. Bookmark / 10. Notify (icon toggles) ──────────────────────────────── */

function IconToggle({
  icon,
  onLabel,
  offLabel,
  motionOn,
  pressed,
  defaultPressed,
  onPressedChange,
  variant = "outline",
  onClick,
  ...props
}: ToggleProps & { icon: string; onLabel: React.ReactNode; offLabel: React.ReactNode; motionOn: Record<string, number[]> }) {
  const [on, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton
      variant={variant}
      aria-pressed={on}
      onClick={(e) => {
        onClick?.(e);
        toggle();
      }}
      {...props}
    >
      <motion.span
        className={cn("inline-flex", on && "text-primary")}
        initial={false}
        animate={reduce ? undefined : on ? motionOn : { scale: [1, 0.85, 1], y: 0, rotate: 0, scaleY: 1 }}
        transition={{ duration: duration.hero, ease: ease.standard }}
      >
        <Icon d={icon} fill={on ? "currentColor" : "none"} />
      </motion.span>
      <Swap k={on ? "on" : "off"}>{on ? onLabel : offLabel}</Swap>
    </AnimatedButton>
  );
}

export function BookmarkButton(props: ToggleProps & { savedLabel?: React.ReactNode; label?: React.ReactNode }) {
  const { savedLabel = "Saved", label = "Save", ...rest } = props;
  return <IconToggle icon={P.bookmark} onLabel={savedLabel} offLabel={label} motionOn={{ y: [-6, 0], scaleY: [1.2, 1] }} {...rest} />;
}

export function NotifyButton(props: ToggleProps & { onLabel?: React.ReactNode; label?: React.ReactNode }) {
  const { onLabel = "Notifying", label = "Notify me", ...rest } = props;
  return <IconToggle icon={P.bell} onLabel={onLabel} offLabel={label} motionOn={{ rotate: [0, 18, -14, 10, -6, 0] }} {...rest} />;
}

/* ── 11. Multi-step ───────────────────────────────────────────────────────── */

export interface StepsButtonProps extends Base {
  children: React.ReactNode;
  /** Steps run in order; each label shows while its work runs. */
  steps: { label: React.ReactNode; run: () => unknown | Promise<unknown> }[];
  successLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
}

export function StepsButton({ children, steps, successLabel = "All done", errorLabel = "Failed", variant = "primary", ...props }: StepsButtonProps) {
  const [step, setStep] = React.useState(-1);
  const [status, setStatus] = React.useState<ButtonStatus>("idle");
  const later = useReset(1800);
  const running = step >= 0;
  return (
    <AnimatedButton
      variant={variant}
      status={status}
      successLabel={successLabel}
      errorLabel={errorLabel}
      aria-busy={running || undefined}
      onClick={async () => {
        if (running || status !== "idle") return;
        let next: ButtonStatus = "success";
        try {
          for (let i = 0; i < steps.length; i++) {
            setStep(i);
            await steps[i]!.run();
          }
        } catch {
          next = "error";
        }
        setStep(-1);
        setStatus(next);
        later(() => setStatus("idle"));
      }}
      {...props}
    >
      <Swap k={running ? `s${step}` : "idle"}>
        {running ? (
          <>
            <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
            {steps[step]?.label}
            <span className="text-xs opacity-60 tabular-nums">
              {step + 1}/{steps.length}
            </span>
          </>
        ) : (
          children
        )}
      </Swap>
    </AnimatedButton>
  );
}

/* ── 12. Upvote ───────────────────────────────────────────────────────────── */

export function UpvoteButton({ count = 0, pressed, defaultPressed, onPressedChange, variant = "outline", className, onClick, ...props }: LikeButtonProps) {
  const [on, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const reduce = usePrefersReducedMotion();
  const total = count + (on ? 1 : 0);
  return (
    <AnimatedButton
      variant={variant}
      aria-pressed={on}
      aria-label={`Upvote, ${total} votes`}
      className={cn("flex-col gap-0.5 px-3 py-1.5 h-auto", on && "border-primary/50 bg-primary/10 text-primary", className)}
      onClick={(e) => {
        onClick?.(e);
        toggle();
      }}
      {...props}
    >
      <motion.span className="inline-flex" animate={on && !reduce ? { y: [0, -5, 0] } : { y: 0 }} transition={{ duration: duration.slow, ease: ease.enter }}>
        <Icon d="M12 5l7 8h-4.5v6h-5v-6H5z" fill={on ? "currentColor" : "none"} />
      </motion.span>
      <span className="text-xs tabular-nums">
        <Swap k={total} direction={on ? 1 : -1}>
          {total}
        </Swap>
      </span>
    </AnimatedButton>
  );
}

/* ── 13. Retry (fails, offers retry with a spinning icon) ─────────────────── */

export function RetryButton({ children, action, variant = "outline", ...props }: Base & { children: React.ReactNode; action: () => unknown | Promise<unknown> }) {
  const [phase, setPhase] = React.useState<"idle" | "loading" | "failed" | "done">("idle");
  const later = useReset(1800);
  return (
    <AnimatedButton
      variant={variant}
      aria-busy={phase === "loading" || undefined}
      className={cn(phase === "failed" && "border-destructive/50 text-destructive")}
      onClick={async () => {
        if (phase === "loading") return;
        setPhase("loading");
        try {
          await action();
          setPhase("done");
          later(() => setPhase("idle"));
        } catch {
          setPhase("failed");
        }
      }}
      {...props}
    >
      <Swap k={phase}>
        {phase === "idle" && children}
        {phase === "loading" && (
          <>
            <Icon d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" className="animate-spin motion-reduce:animate-none" /> Trying…
          </>
        )}
        {phase === "failed" && (
          <>
            <Icon d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /> Failed, retry
          </>
        )}
        {phase === "done" && (
          <>
            <Icon d={P.check} /> Connected
          </>
        )}
      </Swap>
      <span className="sr-only" aria-live="polite">
        {phase === "failed" ? "Failed. Press to retry." : phase === "done" ? "Done" : ""}
      </span>
    </AnimatedButton>
  );
}

/* ── 14. Generate (AI: twinkling sparkle, shimmering label) ───────────────── */

export function GenerateButton({ children = "Generate", doneLabel = "Generated", action, variant = "gradient", ...props }: Base & { children?: React.ReactNode; doneLabel?: React.ReactNode; action?: () => unknown | Promise<unknown> }) {
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done">("idle");
  const reduce = usePrefersReducedMotion();
  const later = useReset(1800);
  return (
    <AnimatedButton
      variant={variant}
      aria-busy={phase === "busy" || undefined}
      onClick={async () => {
        if (phase !== "idle") return;
        setPhase("busy");
        await Promise.all([action?.(), wait(reduce ? 0 : 600)]);
        setPhase("done");
        later(() => setPhase("idle"));
      }}
      {...props}
    >
      <motion.span
        className="inline-flex"
        animate={phase === "busy" && !reduce ? { rotate: [0, 180, 360], scale: [1, 0.7, 1] } : { rotate: 0, scale: 1 }}
        transition={phase === "busy" ? { duration: 1.2, repeat: Infinity, ease: ease.standard } : spring.snappy}
      >
        <Icon d="M12 3c.4 4.3 3.7 7.6 8 8-4.3.4-7.6 3.7-8 8-.4-4.3-3.7-7.6-8-8 4.3-.4 7.6-3.7 8-8z" fill="currentColor" />
      </motion.span>
      <Swap k={phase}>
        {phase === "busy" ? (
          <span className="bg-[linear-gradient(90deg,currentColor_30%,color-mix(in_oklch,currentColor_35%,transparent)_50%,currentColor_70%)] bg-[length:200%_100%] bg-clip-text text-transparent motion-safe:animate-[shimmer-text_1.4s_linear_infinite]">
            Generating…
          </span>
        ) : phase === "done" ? (
          doneLabel
        ) : (
          children
        )}
      </Swap>
      <style>{"@keyframes shimmer-text{from{background-position:100% 0}to{background-position:-100% 0}}"}</style>
      <span className="sr-only" aria-live="polite">
        {phase === "done" ? "Generated" : ""}
      </span>
    </AnimatedButton>
  );
}

/* ── 15. Upload (file picker → progress → done) ───────────────────────────── */

export function UploadButton({
  children = "Upload file",
  accept,
  upload,
  variant = "outline",
  ...props
}: Base & { children?: React.ReactNode; accept?: string; upload: (file: File, report: (p: number) => void) => Promise<unknown> }) {
  const input = React.useRef<HTMLInputElement>(null);
  const [status, setStatus] = React.useState<ButtonStatus>("idle");
  const [pct, setPct] = React.useState(0);
  const [name, setName] = React.useState("");
  const fill = useMotionValue(0);
  const later = useReset(1800);
  const run = async (file: File) => {
    setName(file.name.length > 14 ? file.name.slice(0, 12) + "…" : file.name);
    setStatus("loading");
    setPct(0);
    fill.set(0);
    try {
      await upload(file, (p) => {
        const v = Math.min(1, Math.max(0, p));
        setPct(Math.round(v * 100));
        animate(fill, v, { duration: duration.base, ease: ease.standard });
      });
      setStatus("success");
    } catch {
      setStatus("error");
    }
    animate(fill, 0, { duration: duration.slow, ease: ease.exit, delay: duration.base });
    if (input.current) input.current.value = "";
    later(() => setStatus("idle"));
  };
  return (
    <>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => {
        const f = e.target.files?.[0];
        if (f) void run(f);
      }} />
      <AnimatedButton
        variant={variant}
        status={status === "loading" ? "idle" : status}
        aria-busy={status === "loading" || undefined}
        successLabel={`Uploaded ${name}`}
        overlay={<motion.span className="absolute inset-0 origin-left bg-current opacity-15 rtl:origin-right" style={{ scaleX: fill }} />}
        onClick={() => status === "idle" && input.current?.click()}
        {...props}
      >
        <Swap k={status === "loading" ? "p" : "i"}>
          {status === "loading" ? (
            <span className="min-w-[4ch] text-center tabular-nums">{pct}%</span>
          ) : (
            <>
              <Icon d="M12 20V9M7 14l5-5 5 5M5 4h14" /> {children}
            </>
          )}
        </Swap>
      </AnimatedButton>
    </>
  );
}

/* ── 16. Mute ↔ unmute ────────────────────────────────────────────────────── */

export function MuteButton({ pressed, defaultPressed, onPressedChange, variant = "ghost", onClick, ...props }: ToggleProps) {
  const [muted, toggle] = useToggle({ pressed, defaultPressed, onPressedChange });
  const reduce = usePrefersReducedMotion();
  const tr = reduce ? { duration: 0 } : spring.snappy;
  return (
    <AnimatedButton variant={variant} size="icon" aria-pressed={muted} aria-label={muted ? "Unmute" : "Mute"} onClick={(e) => { onClick?.(e); toggle(); }} {...props}>
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9h3l5-4v14l-5-4H4z" />
        <motion.path d="M16 9.5a3.5 3.5 0 0 1 0 5" initial={false} animate={{ opacity: muted ? 0 : 1, pathLength: muted ? 0 : 1 }} transition={tr} />
        <motion.path d="M18.5 7a7 7 0 0 1 0 10" initial={false} animate={{ opacity: muted ? 0 : 1, pathLength: muted ? 0 : 1 }} transition={{ ...tr, delay: muted || reduce ? 0 : 0.05 }} />
        <motion.path d="M16 9l5 6M21 9l-5 6" initial={false} animate={{ opacity: muted ? 1 : 0, pathLength: muted ? 1 : 0 }} transition={tr} />
      </svg>
    </AnimatedButton>
  );
}

/* ── 17. Lock ↔ unlock (shackle lifts) ────────────────────────────────────── */

export function LockButton({ pressed, defaultPressed, onPressedChange, variant = "outline", onClick, ...props }: ToggleProps) {
  const [locked, toggle] = useToggle({ pressed, defaultPressed: defaultPressed ?? true, onPressedChange });
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton variant={variant} aria-pressed={locked} onClick={(e) => { onClick?.(e); toggle(); }} {...props}>
      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <motion.path
          d="M8 11V7a4 4 0 0 1 8 0v4"
          initial={false}
          animate={{ y: locked ? 0 : -3, rotateY: locked || reduce ? 0 : 180 }}
          style={{ transformOrigin: "8px 11px" }}
          transition={reduce ? { duration: 0 } : spring.playful}
        />
      </svg>
      <Swap k={locked ? "l" : "u"}>{locked ? "Locked" : "Unlocked"}</Swap>
    </AnimatedButton>
  );
}

/* ── 18. Delete with undo (countdown ring) ────────────────────────────────── */

export function UndoDeleteButton({ children = "Delete", seconds = 5, action, onUndo, variant = "outline", className, ...props }: Base & { children?: React.ReactNode; seconds?: number; action: () => unknown; onUndo?: () => void }) {
  const [pending, setPending] = React.useState(false);
  const [gone, setGone] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const later = useReset(1800);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const reduce = usePrefersReducedMotion();
  return (
    <AnimatedButton
      variant={variant}
      className={cn(pending && "border-destructive/40", className)}
      onClick={() => {
        if (gone) return;
        if (pending) {
          clearTimeout(timer.current);
          setPending(false);
          onUndo?.();
          return;
        }
        setPending(true);
        timer.current = setTimeout(() => {
          setPending(false);
          setGone(true);
          void action();
          later(() => setGone(false));
        }, seconds * 1000);
      }}
      {...props}
    >
      <Swap k={gone ? "g" : pending ? "p" : "i"}>
        {gone ? (
          <>
            <Icon d={P.check} /> Deleted
          </>
        ) : pending ? (
          <>
            <span className="relative size-4">
              <svg viewBox="0 0 20 20" className="size-4 -rotate-90" aria-hidden="true">
                <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
                <motion.circle
                  cx="10"
                  cy="10"
                  r="8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  initial={{ pathLength: 1 }}
                  animate={{ pathLength: 0 }}
                  transition={{ duration: reduce ? 0 : seconds, ease: "linear" }}
                />
              </svg>
            </span>
            Undo
          </>
        ) : (
          <>
            <Icon d={P.trash} /> {children}
          </>
        )}
      </Swap>
      <span className="sr-only" aria-live="polite">
        {pending ? `Deleting in ${seconds} seconds. Press to undo.` : gone ? "Deleted" : ""}
      </span>
    </AnimatedButton>
  );
}

/* ── 19. Subscribe (button grows into an email field) ─────────────────────── */

export function SubscribeButton({ children = "Subscribe", action, className }: { children?: React.ReactNode; action: (email: string) => unknown | Promise<unknown>; className?: string }) {
  const [open, setOpen] = React.useState(false);
  const [phase, setPhase] = React.useState<"idle" | "busy" | "done" | "error">("idle");
  const reduce = usePrefersReducedMotion();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  const tr = reduce ? { duration: 0 } : spring.snappy;
  return (
    <motion.form
      layout={!reduce}
      transition={tr}
      className={cn("inline-flex h-10 items-center overflow-hidden rounded-full border border-border bg-background p-1", className)}
      onSubmit={async (e) => {
        e.preventDefault();
        const email = inputRef.current?.value ?? "";
        if (!open) return;
        setPhase("busy");
        try {
          await action(email);
          setPhase("done");
        } catch {
          setPhase("error");
        }
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {open && phase !== "done" && (
          <motion.span key="field" className="flex items-center" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: "auto" }} exit={{ opacity: 0, width: 0 }} transition={tr}>
            <label htmlFor={id} className="sr-only">
              Email address
            </label>
            <input
              ref={inputRef}
              id={id}
              type="email"
              required
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={phase === "error" || undefined}
              className="h-8 w-48 bg-transparent px-3 text-sm outline-none placeholder:text-muted-foreground"
            />
          </motion.span>
        )}
      </AnimatePresence>
      <motion.button
        layout={!reduce}
        transition={tr}
        type={open ? "submit" : "button"}
        aria-busy={phase === "busy" || undefined}
        onClick={() => {
          if (!open) {
            setOpen(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }
        }}
        className="inline-flex h-8 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Swap k={phase}>
          {phase === "idle" && children}
          {phase === "busy" && <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none" />}
          {phase === "done" && (
            <>
              <Icon d={P.check} /> You're in
            </>
          )}
          {phase === "error" && "Try again"}
        </Swap>
      </motion.button>
      <span className="sr-only" aria-live="polite">
        {phase === "done" ? "Subscribed" : phase === "error" ? "Something went wrong" : ""}
      </span>
    </motion.form>
  );
}
