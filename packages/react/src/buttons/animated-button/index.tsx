"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import type { MotionStyle, MotionValue } from "motion/react";
import { cn } from "@/lib/utils";
import { useActive, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";

/* ── Skins: one behaviour, many looks ─────────────────────────────────────── */

export const buttonVariants = {
  solid: "bg-foreground text-background hover:bg-foreground/90",
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  outline: "border border-foreground/20 bg-transparent hover:bg-foreground/5",
  ghost: "bg-transparent hover:bg-foreground/5",
  glass:
    "border border-foreground/12 bg-foreground/5 backdrop-blur-md shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_14%,transparent)] hover:bg-foreground/8",
  beam: "bg-background text-foreground",
  liquid:
    "border border-primary/50 text-foreground hover:text-primary-foreground focus-visible:text-primary-foreground transition-[color] duration-(--duration-slow)",
  gradient:
    "text-white bg-[linear-gradient(110deg,var(--primary),var(--ring),var(--primary))] bg-[length:200%_100%] bg-[position:0%_0] hover:bg-[position:100%_0] transition-[background-position] duration-(--duration-hero) ease-(--ease-standard) shadow-[inset_0_1px_0_0_rgb(255_255_255/0.22)]",
  aurora: "bg-primary text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.22)]",
  shimmer: "bg-foreground text-background",
  glow:
    "bg-primary text-primary-foreground shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_70%,white),0_6px_20px_-6px_var(--primary)] hover:shadow-[0_0_0_1px_color-mix(in_oklch,var(--primary)_70%,white),0_10px_34px_-4px_var(--primary)] transition-shadow duration-(--duration-base)",
  raised:
    "bg-primary text-primary-foreground shadow-[0_4px_0_0_color-mix(in_oklch,var(--primary)_55%,black)] active:translate-y-[3px] active:shadow-[0_1px_0_0_color-mix(in_oklch,var(--primary)_55%,black)] transition-[translate,box-shadow] duration-(--duration-instant)",
  soft:
    "bg-muted text-foreground shadow-[inset_0_1px_0_0_color-mix(in_oklch,var(--foreground)_10%,transparent),0_1px_2px_0_rgb(0_0_0/0.2),0_6px_14px_-6px_rgb(0_0_0/0.35)] active:shadow-[inset_0_2px_5px_0_rgb(0_0_0/0.3)]",
  "gradient-border": "bg-background text-foreground",
  metal:
    "text-background bg-[linear-gradient(180deg,color-mix(in_oklch,var(--foreground)_96%,transparent),color-mix(in_oklch,var(--foreground)_62%,transparent)_55%,color-mix(in_oklch,var(--foreground)_88%,transparent))] shadow-[inset_0_1px_0_0_rgb(255_255_255/0.6),inset_0_-1px_0_0_rgb(0_0_0/0.25),0_1px_3px_rgb(0_0_0/0.35)]",
  neon:
    "border border-primary bg-primary/5 text-primary [text-shadow:0_0_12px_color-mix(in_oklch,var(--primary)_70%,transparent)] shadow-[0_0_14px_-3px_var(--primary),inset_0_0_12px_-5px_var(--primary)] hover:bg-primary/10",
  link: "bg-transparent text-foreground",
  editorial:
    "border-2 border-foreground bg-transparent text-foreground font-bold uppercase tracking-[0.12em] text-xs hover:bg-foreground hover:text-background transition-colors duration-(--duration-fast)",
  brutal:
    "border-2 border-foreground bg-primary text-primary-foreground font-semibold shadow-[4px_4px_0_0_var(--foreground)] hover:-translate-x-px hover:-translate-y-px hover:shadow-[5px_5px_0_0_var(--foreground)] active:translate-x-[3px] active:translate-y-[3px] active:shadow-[1px_1px_0_0_var(--foreground)] transition-[translate,box-shadow] duration-(--duration-instant)",
  retro:
    "bg-[linear-gradient(180deg,color-mix(in_oklch,var(--primary)_80%,white),var(--primary)_60%)] text-primary-foreground font-semibold shadow-[inset_0_1px_0_0_rgb(255_255_255/0.45),inset_0_-2px_0_0_rgb(0_0_0/0.25),0_2px_0_0_color-mix(in_oklch,var(--primary)_50%,black)] active:shadow-[inset_0_2px_3px_0_rgb(0_0_0/0.3)] active:translate-y-px",
} as const;

/** Pointer highlight colour per skin: must contrast with the surface it sits on. */
export const buttonHighlights = {
  solid: "text-background/20",
  primary: "text-primary-foreground/20",
  outline: "text-foreground/6 dark:text-primary/12",
  ghost: "text-foreground/6 dark:text-primary/12",
  glass: "text-foreground/10",
  beam: "text-primary/15",
  liquid: "text-primary-foreground/15",
  gradient: "text-white/20",
  aurora: "text-white/20",
  shimmer: "text-background/20",
  glow: "text-primary-foreground/20",
  raised: "text-primary-foreground/20",
  soft: "text-foreground/8",
  "gradient-border": "text-primary/15",
  metal: "text-white/40",
  neon: "text-primary/20",
  link: "text-transparent",
  editorial: "text-foreground/10",
  brutal: "text-primary-foreground/20",
  retro: "text-white/25",
} as const;

export const buttonShapes = {
  rounded: "rounded-lg",
  pill: "rounded-full",
  square: "rounded-none",
} as const;
export type ButtonShape = keyof typeof buttonShapes;

export const buttonSizes = {
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-4 text-sm",
  lg: "h-12 px-6 text-base",
  icon: "size-10 p-0 text-sm",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;
export type ButtonSize = keyof typeof buttonSizes;
export type ButtonStatus = "idle" | "loading" | "success" | "error";
export type ButtonClickEffect = "none" | "ripple" | "burst";

/* ── Tempo: one dial for every button's speed ─────────────────────────────── */

const TempoContext = React.createContext(1);

const CSS_DURATIONS = { instant: 100, fast: 150, base: 250, slow: 400, hero: 700, "spring-snappy": 375, "spring-gentle": 625, "spring-playful": 750 } as const;

/**
 * Speeds every animation inside it up (`tempo` > 1) or slows it down (< 1): Motion transitions via
 * `useTempo`/`pace`, and CSS transitions via the `--tempo` and `--duration-*` variables it sets.
 * Reduced motion still wins. @default 1
 */
export function MotionProvider({ tempo = 1, children }: { tempo?: number; children: React.ReactNode }) {
  const t = Math.max(0.1, tempo);
  const reduce = usePrefersReducedMotion();
  const style: Record<string, string | number> = { display: "contents", "--tempo": t };
  if (!reduce && t !== 1) for (const [k, ms] of Object.entries(CSS_DURATIONS)) style[`--duration-${k}`] = `${Math.round(ms / t)}ms`;
  return (
    <TempoContext.Provider value={t}>
      <div style={style as React.CSSProperties}>{children}</div>
    </TempoContext.Provider>
  );
}

/** Current tempo from the nearest MotionProvider (1 outside one). */
export function useTempo() {
  return React.useContext(TempoContext);
}

/** @deprecated Use MotionProvider. */
export const ButtonsProvider = MotionProvider;
/** @deprecated Use useTempo. */
export const useButtonTempo = useTempo;

export { pace };
const BURST = 8;
const BURST_DISTANCE = 26;

/* ── Small parts ──────────────────────────────────────────────────────────── */

function Spinner({ paused }: { paused: boolean }) {
  return (
    <span
      data-button-spinner
      className={cn(
        "size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none",
        paused && "[animation-play-state:paused]",
      )}
    />
  );
}

/** Icon whose stroke draws itself in. */
function DrawnIcon({ d, reduce, label }: { d: string; reduce: boolean; label: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true" data-button-icon={label}>
      <motion.path
        d={d}
        initial={{ pathLength: reduce ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={reduce ? { duration: 0 } : { duration: duration.slow, ease: ease.enter }}
      />
    </svg>
  );
}

const CHECK = "M5 12.5l4.5 4.5L19 7.5";
const CROSS = "M7 7l10 10M17 7L7 17";

/** Conic beam that travels around the rim. Static under reduced motion or off-screen. */
function BeamRim({ running, still = false }: { running: boolean; still?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit]"
      style={{
        padding: 1,
        mask: "linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0)",
        WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        WebkitMaskComposite: "xor",
      }}
    >
      <span className="absolute inset-0 rounded-[inherit] border border-foreground/12" />
      {still ? (
        <span className="absolute inset-0 bg-[linear-gradient(120deg,var(--primary),var(--ring),var(--chart-2),var(--primary))]" />
      ) : (
      <span
        className={cn(
          "absolute top-1/2 left-1/2 aspect-square w-[max(300%,18rem)] -translate-x-1/2 -translate-y-1/2 animate-spin [animation-duration:3.2s] motion-reduce:animate-none",
          "bg-[conic-gradient(from_0deg,transparent_0_62%,var(--primary)_82%,var(--ring)_92%,transparent_100%)]",
          !running && "[animation-play-state:paused]",
        )}
      />
      )}
    </span>
  );
}

/* ── AnimatedButton ───────────────────────────────────────────────────────── */

export interface AnimatedButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: React.Ref<HTMLButtonElement>;
  /** Render your own element (e.g. a link). Skins apply; layers, states and effects do not. */
  asChild?: boolean;
  /** Skin. @default "solid" */
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Corner style. Defaults per skin: square for editorial and brutal, rounded otherwise. */
  shape?: ButtonShape;
  /** Controlled status. Overrides `loading` and the status driven by `action`. */
  status?: ButtonStatus;
  /** Shorthand for `status="loading"`. @default false */
  loading?: boolean;
  /** Async work run on click (or on confirm with `holdToConfirm`). Drives loading → success / error, then back to idle. */
  action?: () => unknown | Promise<unknown>;
  /** Ms before success / error returns to idle. @default 1800 */
  resetAfter?: number;
  /** Labels per state. When omitted the icon shows over the kept label, so the width never changes. */
  loadingLabel?: React.ReactNode;
  successLabel?: React.ReactNode;
  errorLabel?: React.ReactNode;
  /** Screen-reader messages per state. */
  statusMessages?: Partial<Record<Exclude<ButtonStatus, "idle">, string>>;
  /** Press and hold for this many ms to confirm. Fires `onConfirm` (and `action`). */
  holdToConfirm?: number;
  onConfirm?: () => void;
  /** Feedback played where the button is clicked. Off under reduced motion. @default "none" */
  clickEffect?: ButtonClickEffect;
  /** Icon before the label. */
  iconStart?: React.ReactNode;
  /** Icon after the label. Nudges forward on hover. */
  iconEnd?: React.ReactNode;
  /** Scale down while pressed. @default true */
  pressScale?: boolean;
  /** Scale while pressed. @default 0.97 */
  tapScale?: number;
  /** Scale while hovered (fine pointers only). @default 1 */
  hoverScale?: number;
  /** Composition hooks for wrappers such as MagneticButton. */
  labelX?: MotionValue<number>;
  labelY?: MotionValue<number>;
  hitStyle?: MotionStyle;
  overlay?: React.ReactNode;
}

export function AnimatedButton({
  ref,
  asChild = false,
  variant = "solid",
  size = "md",
  shape,
  status: statusProp,
  loading = false,
  action,
  resetAfter = 1800,
  loadingLabel,
  successLabel,
  errorLabel,
  statusMessages,
  holdToConfirm,
  onConfirm,
  clickEffect = "none",
  iconStart,
  iconEnd,
  pressScale = true,
  tapScale = 0.97,
  hoverScale = 1,
  labelX,
  labelY,
  hitStyle,
  overlay,
  disabled,
  className,
  children,
  onClick,
  onPointerDown,
  onPointerEnter,
  onPointerLeave,
  onKeyDown,
  onKeyUp,
  ...props
}: AnimatedButtonProps) {
  const reduce = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLSpanElement>(null);
  const live = useActive(rootRef);

  /* Status: controlled → `loading` → internal (action). */
  const [auto, setAuto] = React.useState<ButtonStatus>("idle");
  const status: ButtonStatus = statusProp ?? (loading ? "loading" : auto);
  const busy = status === "loading" && !asChild;
  const mounted = React.useRef(true);
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(resetTimer.current);
    };
  }, []);

  const run = React.useCallback(async () => {
    if (!action) return;
    clearTimeout(resetTimer.current);
    setAuto("loading");
    let next: ButtonStatus = "success";
    try {
      await action();
    } catch {
      next = "error";
    }
    if (!mounted.current) return;
    setAuto(next);
    resetTimer.current = setTimeout(() => mounted.current && setAuto("idle"), resetAfter);
  }, [action, resetAfter]);

  /* Error shake (transform only, interruptible). */
  const shake = useMotionValue(0);
  React.useEffect(() => {
    if (status !== "error" || reduce) return;
    const c = animate(shake, [0, -5, 5, -3, 3, 0], { duration: duration.slow, ease: ease.standard });
    return () => c.stop();
  }, [status, reduce, shake]);

  /* Press scale. */
  const scale = useMotionValue(1);
  const tempo = useTempo();
  const hovered = React.useRef(false);
  const press = (down: boolean) => {
    if (!pressScale || reduce) return;
    animate(scale, down ? tapScale : hovered.current ? hoverScale : 1, pace(spring.snappy, tempo));
  };
  const hover = (on: boolean) => {
    hovered.current = on;
    if (hoverScale === 1 || reduce) return;
    animate(scale, on ? hoverScale : 1, pace(spring.snappy, tempo));
  };

  /* Click effects. */
  type Fx = { id: number; x: number; y: number; r: number };
  const [fx, setFx] = React.useState<Fx[]>([]);
  const fxId = React.useRef(0);
  const spawn = (el: HTMLElement, clientX?: number, clientY?: number) => {
    if (clickEffect === "none" || reduce) return;
    const b = el.getBoundingClientRect();
    const x = clientX === undefined ? b.width / 2 : clientX - b.left;
    const y = clientY === undefined ? b.height / 2 : clientY - b.top;
    const r = Math.hypot(Math.max(x, b.width - x), Math.max(y, b.height - y));
    setFx((list) => [...list.slice(-4), { id: ++fxId.current, x, y, r }]);
  };
  const clearFx = (id: number) => setFx((list) => list.filter((f) => f.id !== id));

  /* Hold to confirm. */
  const hold = useMotionValue(0);
  const holding = React.useRef(false);
  const holdCtl = React.useRef<ReturnType<typeof animate> | null>(null);
  const btnRef = React.useRef<HTMLButtonElement | null>(null);
  const cancelHold = React.useCallback(() => {
    if (!holding.current) return;
    holding.current = false;
    holdCtl.current?.stop();
    holdCtl.current = animate(hold, 0, { duration: duration.fast, ease: ease.exit });
  }, [hold]);
  const startHold = () => {
    if (!holdToConfirm || busy || disabled || holding.current) return;
    holding.current = true;
    holdCtl.current?.stop();
    holdCtl.current = animate(hold, 1, {
      duration: (holdToConfirm * (1 - hold.get())) / 1000,
      ease: "linear",
      onComplete: () => {
        holding.current = false;
        animate(hold, 0, { duration: duration.base, ease: ease.exit });
        if (btnRef.current) spawn(btnRef.current);
        onConfirm?.();
        void run();
      },
    });
    window.addEventListener("pointerup", cancelHold, { once: true });
    window.addEventListener("pointercancel", cancelHold, { once: true });
  };
  React.useEffect(() => () => {
    window.removeEventListener("pointerup", cancelHold);
    window.removeEventListener("pointercancel", cancelHold);
  }, [cancelHold]);
  const labelOffsetX = useTransform(() => (labelX?.get() ?? 0) + shake.get());

  /* Label: shake plus any wrapper parallax. */
  const setRefs = (node: HTMLButtonElement | null) => {
    btnRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) (ref as React.RefObject<HTMLButtonElement | null>).current = node;
  };

  const custom = status === "loading" ? loadingLabel : status === "success" ? successLabel : status === "error" ? errorLabel : undefined;
  const overlayIcon = status !== "idle" && custom == null;
  const icon =
    status === "loading" ? <Spinner paused={!live} /> : status === "success" ? <DrawnIcon d={CHECK} reduce={reduce} label="success" /> : status === "error" ? <DrawnIcon d={CROSS} reduce={reduce} label="error" /> : null;

  const enter = reduce ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" };
  const exit = reduce ? { opacity: 0, transition: { duration: duration.fast } } : { opacity: 0, y: -6, filter: "blur(4px)", transition: pace({ duration: duration.fast, ease: ease.exit }, tempo) };
  const show = { y: 0, filter: "blur(0px)", transition: pace({ duration: duration.base, ease: ease.enter }, tempo) };

  const messages = { loading: "Loading", success: "Done", error: "Something went wrong", ...statusMessages };
  const Comp = asChild ? Slot : "button";

  return (
    <motion.span ref={rootRef} data-animated-button className="relative inline-block" style={{ scale }}>
      <Comp
        ref={setRefs}
        data-status={status}
        data-variant={variant}
        className={cn(
          "group/btn inline-flex items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors duration-(--duration-instant) motion-reduce:duration-(--duration-fast)",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-50",
          !asChild && "relative isolate",
          busy && "cursor-progress",
          buttonVariants[variant],
          buttonShapes[shape ?? (variant === "editorial" || variant === "brutal" ? "square" : "rounded")],
          variant === "link" ? "h-auto px-0 py-1 text-sm" : buttonSizes[size],
          className,
        )}
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
          if (busy) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          onClick?.(e);
          if (e.defaultPrevented || holdToConfirm) return;
          spawn(e.currentTarget, e.detail === 0 ? undefined : e.clientX, e.detail === 0 ? undefined : e.clientY);
          void run();
        }}
        onPointerEnter={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerEnter?.(e);
          if (e.pointerType === "mouse") hover(true);
        }}
        onPointerLeave={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerLeave?.(e);
          hover(false);
        }}
        onPointerDown={(e: React.PointerEvent<HTMLButtonElement>) => {
          onPointerDown?.(e);
          if (e.button !== 0) return;
          press(true);
          window.addEventListener("pointerup", () => press(false), { once: true });
          startHold();
        }}
        onKeyDown={(e: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyDown?.(e);
          if (holdToConfirm && !e.repeat && (e.key === " " || e.key === "Enter")) {
            e.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(e: React.KeyboardEvent<HTMLButtonElement>) => {
          onKeyUp?.(e);
          if (holdToConfirm && (e.key === " " || e.key === "Enter")) cancelHold();
        }}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {/* Clickable area that stays put when a wrapper moves the visual. */}
            <motion.span aria-hidden="true" data-button-hit className="absolute inset-0" style={hitStyle} />
            {variant === "beam" && <BeamRim running={live && !reduce} />}
            {variant === "gradient-border" && <BeamRim running={false} still />}
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]">
              {variant === "aurora" && (
                <span
                  className={cn(
                    "absolute top-1/2 left-1/2 aspect-square w-[max(300%,18rem)] -translate-x-1/2 -translate-y-1/2 animate-spin [animation-duration:7s] motion-reduce:animate-none",
                    "bg-[conic-gradient(from_0deg,var(--chart-1),var(--chart-2),var(--chart-3),var(--chart-4),var(--chart-1))] opacity-90",
                    !live && "[animation-play-state:paused]",
                  )}
                />
              )}
              {variant === "shimmer" && live && !reduce && (
                <motion.span
                  className="absolute inset-y-0 left-0 w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,color-mix(in_oklch,var(--background)_35%,transparent),transparent)]"
                  initial={{ x: "-120%" }}
                  animate={{ x: "320%" }}
                  transition={{ duration: 1.1, ease: ease.standard, repeat: Infinity, repeatDelay: 1.8 }}
                />
              )}
              {variant === "link" && (
                <span className="absolute inset-x-0 bottom-1 h-px origin-right scale-x-0 bg-current transition-transform duration-(--duration-base) ease-(--ease-standard) group-hover/btn:origin-left group-hover/btn:scale-x-100 group-focus-visible/btn:scale-x-100 motion-reduce:transition-none rtl:origin-left rtl:group-hover/btn:origin-right" />
              )}
              {variant === "liquid" && (
                <span className="absolute inset-0 translate-y-full rounded-t-[45%] bg-primary transition-[translate,border-radius] duration-(--duration-slow) ease-(--ease-enter) group-hover/btn:translate-y-0 group-hover/btn:rounded-t-none group-focus-visible/btn:translate-y-0 group-focus-visible/btn:rounded-t-none motion-reduce:transition-none" />
              )}
              {overlay}
              {holdToConfirm ? (
                <motion.span data-button-hold className="absolute inset-0 origin-left bg-current opacity-20 rtl:origin-right" style={{ scaleX: hold }} />
              ) : null}
              {clickEffect === "ripple" &&
                fx.map((f) => (
                  <motion.span
                    key={f.id}
                    className="absolute rounded-full bg-current"
                    style={{ left: f.x - f.r, top: f.y - f.r, width: f.r * 2, height: f.r * 2 }}
                    initial={{ scale: 0, opacity: 0.22 }}
                    animate={{ scale: 1, opacity: 0 }}
                    transition={{ duration: duration.hero, ease: ease.enter }}
                    onAnimationComplete={() => clearFx(f.id)}
                  />
                ))}
            </span>
            <motion.span className="pointer-events-none relative inline-flex items-center gap-2" style={{ x: labelOffsetX, y: labelY }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={overlayIcon || status === "idle" ? "base" : status}
                  className="inline-flex items-center gap-2"
                  initial={enter}
                  animate={{ ...show, opacity: overlayIcon ? 0 : 1 }}
                  exit={exit}
                >
                  {overlayIcon || status === "idle" ? (
                    <>
                      {iconStart}
                      {children}
                      {iconEnd && (
                        <span className="inline-flex transition-transform duration-(--duration-base) ease-(--ease-standard) group-hover/btn:translate-x-0.5 rtl:group-hover/btn:-translate-x-0.5 motion-reduce:transition-none">
                          {iconEnd}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      {icon}
                      {custom}
                    </>
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.span>
            <AnimatePresence initial={false}>
              {overlayIcon && (
                <motion.span
                  key={status}
                  aria-hidden="true"
                  data-magnetic-spinner={status === "loading" ? "" : undefined}
                  className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1, transition: reduce ? { duration: duration.fast } : pace(spring.snappy, tempo) }}
                  exit={{ opacity: 0, scale: reduce ? 1 : 0.6, transition: { duration: duration.fast, ease: ease.exit } }}
                >
                  {icon}
                </motion.span>
              )}
            </AnimatePresence>
            {holdToConfirm ? <span className="sr-only">, press and hold to confirm</span> : null}
          </>
        )}
      </Comp>
      {clickEffect === "burst" &&
        fx.map((f) =>
          Array.from({ length: BURST }, (_, i) => {
            const a = (i / BURST) * Math.PI * 2;
            return (
              <motion.span
                key={`${f.id}-${i}`}
                aria-hidden="true"
                className="pointer-events-none absolute size-1.5 rounded-full bg-primary"
                style={{ left: f.x - 3, top: f.y - 3 }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: Math.cos(a) * BURST_DISTANCE, y: Math.sin(a) * BURST_DISTANCE, opacity: 0, scale: 0.4 }}
                transition={{ duration: duration.slow, ease: ease.enter }}
                onAnimationComplete={i === 0 ? () => clearFx(f.id) : undefined}
              />
            );
          }),
        )}
      <span className="sr-only" aria-live="polite">
        {status === "idle" ? "" : messages[status]}
      </span>
    </motion.span>
  );
}

