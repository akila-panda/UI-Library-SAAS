"use client";

import * as React from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { useDirection, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";
import { useFeedback } from "@/components/ui/field";

/* Every control here is built on a real native input (checkbox, radio, range) or the
   matching ARIA pattern, so forms, keyboards, screen readers and forced-colors mode work.
   Visual layers are aria-hidden; forced-colors shows the native-looking outline. */

function useControllable<T>(value: T | undefined, def: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(def);
  const v = value ?? inner;
  const set = React.useCallback((n: T) => (value === undefined && setInner(n), onChange?.(n)), [value, onChange]);
  return [v, set] as const;
}

const focusRing = "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring";

/* ── Checkbox ─────────────────────────────────────────────────────────────── */

export type CheckboxSkin = "default" | "round" | "brutal" | "ink" | "soft";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "checked" | "defaultChecked" | "onChange" | "type"> {
  checked?: boolean | "indeterminate";
  defaultChecked?: boolean | "indeterminate";
  onCheckedChange?: (v: boolean) => void;
  label?: React.ReactNode;
  description?: React.ReactNode;
  skin?: CheckboxSkin;
  invalid?: boolean;
}

const boxSkin: Record<CheckboxSkin, string> = {
  default: "rounded-[5px] border border-input bg-background peer-checked:border-primary peer-checked:bg-primary peer-indeterminate:border-primary peer-indeterminate:bg-primary",
  round: "rounded-full border border-input bg-background peer-checked:border-primary peer-checked:bg-primary peer-indeterminate:bg-primary",
  brutal: "rounded-none border-2 border-foreground bg-background shadow-[2px_2px_0_var(--foreground)] peer-checked:bg-[var(--chart-4)] peer-active:translate-x-px peer-active:translate-y-px peer-active:shadow-none",
  ink: "rounded-[3px] border border-foreground/60 bg-transparent",
  soft: "rounded-md bg-muted shadow-[inset_1px_1px_3px_rgb(0_0_0/0.35)] peer-checked:bg-primary peer-checked:shadow-none",
};

/** Native checkbox with a self-drawing check, a dash morph for indeterminate, and a press squash. */
export function Checkbox({ checked, defaultChecked = false, onCheckedChange, label, description, skin = "default", invalid, className, disabled, id, ...input }: CheckboxProps) {
  const [v, set] = useControllable<boolean | "indeterminate">(checked, defaultChecked, (n) => onCheckedChange?.(n === true));
  const ref = React.useRef<HTMLInputElement>(null);
  const autoId = React.useId();
  const cid = id ?? autoId;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = v === "indeterminate";
  }, [v]);
  const on = v === true;
  const mixed = v === "indeterminate";
  const stroke = skin === "brutal" || skin === "ink" ? "var(--foreground)" : "var(--primary-foreground)";
  const t = reduce ? { duration: 0 } : pace({ duration: duration.base, ease: ease.enter }, tempo);

  return (
    <div className={cn("flex items-start gap-3", disabled && "opacity-50", className)}>
      <span className="relative grid size-5 shrink-0 place-items-center">
        <input
          ref={ref}
          id={cid}
          type="checkbox"
          checked={on}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={description ? `${cid}-d` : undefined}
          onChange={(e) => (set(e.target.checked), fb.tick())}
          className="peer absolute inset-[-10px] z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed forced-colors:static forced-colors:inset-auto forced-colors:size-4 forced-colors:opacity-100"
          {...input}
        />
        <motion.span
          aria-hidden="true"
          whileTap={reduce ? undefined : { scale: 0.85 }}
          className={cn("grid size-[18px] place-items-center transition-colors duration-(--duration-fast) forced-colors:hidden", boxSkin[skin], invalid && "border-destructive", focusRing)}
        >
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke={stroke} strokeWidth={skin === "ink" ? 2.4 : 2.2} strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="m3.5 8.5 3 3 6-7" initial={false} animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={t} />
            <motion.path d="M4 8h8" initial={false} animate={{ pathLength: mixed ? 1 : 0, opacity: mixed ? 1 : 0 }} transition={t} />
          </svg>
        </motion.span>
      </span>
      {(label || description) && (
        <span className="flex flex-col gap-0.5">
          {label && (
            <label htmlFor={cid} className="cursor-pointer text-sm leading-5 font-medium">
              {label}
            </label>
          )}
          {description && (
            <span id={`${cid}-d`} className="text-xs text-muted-foreground">
              {description}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/* ── RadioGroup ───────────────────────────────────────────────────────────── */

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  name?: string;
  label?: React.ReactNode;
  /** "dot": classic; "card": selectable cards with a gliding outline; "list": rows with a sliding highlight. @default "dot" */
  variant?: "dot" | "card" | "list";
  orientation?: "vertical" | "horizontal";
  disabled?: boolean;
  className?: string;
}

/** Native radios (arrow keys, form value, one tab stop). The selection indicator glides between options. */
export function RadioGroup({ options, value, defaultValue = "", onValueChange, name, label, variant = "dot", orientation = "vertical", disabled, className }: RadioGroupProps) {
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const auto = React.useId();
  const group = name ?? auto;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  const t = reduce ? { duration: 0 } : pace(spring.snappy, tempo);
  return (
    <fieldset className={cn("flex flex-col gap-2", className)} disabled={disabled}>
      {label && <legend className="mb-2 text-sm font-medium">{label}</legend>}
      <div className={cn("flex gap-2", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap", variant === "card" && orientation === "horizontal" && "grid grid-cols-[repeat(auto-fit,minmax(10rem,1fr))]")}>
        {options.map((o) => {
          const on = v === o.value;
          const id = `${group}-${o.value}`;
          return (
            <label
              key={o.value}
              htmlFor={id}
              className={cn(
                "relative flex cursor-pointer items-start gap-3 text-sm has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
                variant === "card" && "rounded-xl border border-border p-4 transition-colors hover:bg-muted/40",
                variant === "list" && "rounded-lg px-3 py-2.5",
              )}
            >
              <input id={id} type="radio" name={group} value={o.value} checked={on} disabled={o.disabled} onChange={() => (set(o.value), fb.tick())} className="peer sr-only forced-colors:not-sr-only" />
              {variant !== "dot" && on && <motion.span layoutId={`${group}-hl`} aria-hidden="true" className={cn("absolute inset-0 rounded-[inherit]", variant === "card" ? "border-2 border-primary bg-primary/5" : "bg-muted")} transition={t} />}
              {variant !== "dot" && <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" />}
              {variant !== "list" && (
                <span aria-hidden="true" className={cn("relative mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors forced-colors:hidden", on ? "border-primary" : "border-input", variant === "dot" && focusRing)}>
                  <AnimatePresence initial={false}>
                    {on && <motion.span key="d" className="size-2 rounded-full bg-primary" initial={{ scale: reduce ? 1 : 0 }} animate={{ scale: 1 }} exit={{ scale: 0, transition: { duration: duration.fast } }} transition={pace(spring.playful, tempo)} />}
                  </AnimatePresence>
                </span>
              )}
              {o.icon && <span className="relative text-muted-foreground [&>svg]:size-5">{o.icon}</span>}
              <span className="relative flex flex-col gap-0.5">
                <span className="font-medium">{o.label}</span>
                {o.description && <span className="text-xs text-muted-foreground">{o.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

/* ── Switch ───────────────────────────────────────────────────────────────── */

export type SwitchSkin = "default" | "ios" | "glass" | "brutal" | "retro" | "hanko";

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "checked" | "defaultChecked" | "onChange" | "type" | "size"> {
  checked?: boolean;
  defaultChecked?: boolean;
  /** May return a promise: the switch shows a spinner, stays optimistic, and rolls back with a shake if it rejects. */
  onCheckedChange?: (v: boolean) => void | Promise<unknown>;
  label?: React.ReactNode;
  description?: React.ReactNode;
  skin?: SwitchSkin;
  size?: "sm" | "md" | "lg";
  /** Icons inside the thumb for off/on. */
  icons?: [React.ReactNode, React.ReactNode];
}

const track: Record<SwitchSkin, string> = {
  default: "rounded-full bg-input peer-checked:bg-primary",
  ios: "rounded-full bg-muted-foreground/30 peer-checked:bg-[var(--chart-2)]",
  glass: "rounded-full border border-white/15 bg-white/8 backdrop-blur-md peer-checked:bg-primary/60",
  brutal: "rounded-none border-2 border-foreground bg-background shadow-[2px_2px_0_var(--foreground)] peer-checked:bg-[var(--chart-4)]",
  retro: "rounded-[3px] border border-[var(--chart-2)]/50 bg-black peer-checked:bg-[color-mix(in_oklch,var(--chart-2)_25%,black)]",
  hanko: "rounded-full border border-foreground/40 bg-transparent peer-checked:border-[var(--destructive)]",
};
const thumbSkin: Record<SwitchSkin, string> = {
  default: "rounded-full bg-background shadow-sm",
  ios: "rounded-full bg-white shadow-[0_2px_6px_rgb(0_0_0/0.3)]",
  glass: "rounded-full bg-white/80 shadow-[inset_0_1px_0_white,0_4px_10px_rgb(0_0_0/0.3)]",
  brutal: "rounded-none border-2 border-foreground bg-background",
  retro: "rounded-[2px] bg-[var(--chart-2)] shadow-[0_0_8px_var(--chart-2)]",
  hanko: "rounded-full bg-foreground/70 peer-checked:bg-[var(--destructive)]",
};
const sizes = { sm: { w: 32, h: 18, p: 2 }, md: { w: 40, h: 22, p: 2 }, lg: { w: 52, h: 30, p: 3 } };

/** Native switch (role="switch"). The thumb stretches while pressed and springs across; async handlers show a spinner and roll back on failure. */
export function Switch({ checked, defaultChecked = false, onCheckedChange, label, description, skin = "default", size = "md", icons, disabled, className, id, ...input }: SwitchProps) {
  const [v, setV] = React.useState(checked ?? defaultChecked);
  React.useEffect(() => void (checked !== undefined && setV(checked)), [checked]);
  const [busy, setBusy] = React.useState(false);
  const [pressed, setPressed] = React.useState(false);
  const [shake, setShake] = React.useState(0);
  const auto = React.useId();
  const cid = id ?? auto;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const wrapRef = React.useRef<HTMLSpanElement>(null);
  const dir = useDirection(wrapRef);
  const fb = useFeedback();
  const s = sizes[size];
  const thumb = s.h - s.p * 2;
  const travel = s.w - thumb - s.p * 2;
  const stretch = pressed && !reduce ? 4 : 0;
  const x = (v ? travel - (pressed ? stretch : 0) : 0) * (dir === "rtl" ? -1 : 1);

  const toggle = async (next: boolean) => {
    setV(next);
    fb.tick();
    const r = onCheckedChange?.(next);
    if (r && typeof (r as Promise<unknown>).then === "function") {
      setBusy(true);
      try {
        await r;
      } catch {
        setV(!next);
        setShake((k) => k + 1);
        fb.thud();
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <div className={cn("flex items-start gap-3", disabled && "opacity-50", className)}>
      <motion.span ref={wrapRef} key={shake} className="relative inline-flex shrink-0" style={{ width: s.w, height: s.h }} animate={shake && !reduce ? { x: [0, -4, 4, -2, 0] } : undefined} transition={{ duration: duration.slow }}>
        <input
          id={cid}
          type="checkbox"
          role="switch"
          checked={v}
          disabled={disabled}
          aria-busy={busy || undefined}
          aria-describedby={description ? `${cid}-d` : undefined}
          onChange={(e) => void toggle(e.target.checked)}
          onPointerDown={() => setPressed(true)}
          onPointerUp={() => setPressed(false)}
          onPointerLeave={() => setPressed(false)}
          className="peer absolute inset-[-6px] z-10 cursor-pointer opacity-0 disabled:cursor-not-allowed forced-colors:static forced-colors:opacity-100"
          {...input}
        />
        <span aria-hidden="true" className={cn("absolute inset-0 transition-colors duration-(--duration-base) forced-colors:hidden", track[skin], focusRing)} />
        <motion.span
          aria-hidden="true"
          className={cn("absolute grid place-items-center text-[10px] text-foreground forced-colors:hidden", thumbSkin[skin], skin === "hanko" && v && "bg-[var(--destructive)]")}
          style={{ top: s.p, insetInlineStart: s.p, height: thumb }}
          initial={false}
          animate={{ x, width: thumb + stretch }}
          transition={reduce ? { duration: 0 } : pace(spring.snappy, tempo)}
        >
          {busy ? (
            <svg viewBox="0 0 16 16" className="size-3 text-muted-foreground motion-safe:animate-spin">
              <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="22" strokeDashoffset="8" />
            </svg>
          ) : (
            icons && (
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={String(v)} className="grid [&>svg]:size-3" initial={{ opacity: 0, rotate: reduce ? 0 : -60 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: reduce ? 0 : 60 }} transition={{ duration: duration.fast }}>
                  {v ? icons[1] : icons[0]}
                </motion.span>
              </AnimatePresence>
            )
          )}
        </motion.span>
      </motion.span>
      {(label || description) && (
        <span className="flex flex-col gap-0.5">
          {label && (
            <label htmlFor={cid} className="cursor-pointer text-sm leading-5 font-medium">
              {label}
            </label>
          )}
          {description && (
            <span id={`${cid}-d`} className="text-xs text-muted-foreground">
              {description}
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/* ── Slider ───────────────────────────────────────────────────────────────── */

export interface SliderProps {
  /** One number, or two for a range. */
  value?: number[];
  defaultValue?: number[];
  onValueChange?: (v: number[]) => void;
  /** Fires on release (drag end / key up), for saving. */
  onValueCommit?: (v: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  /** Show tick marks for each step (or pass explicit positions). */
  ticks?: boolean | number[];
  /** Bubble above the thumb while dragging/focused. @default true */
  bubble?: boolean;
  format?: (n: number) => string;
  disabled?: boolean;
  /** "weighted": thumb lags slightly behind the pointer and settles (skeuomorphic feel). */
  feel?: "direct" | "weighted";
  name?: string;
  className?: string;
}

/** One native range input per thumb, layered on a shared track. Ticks give a haptic tick (opt-in) as you pass them. */
export function Slider({ value, defaultValue = [50], onValueChange, onValueCommit, min = 0, max = 100, step = 1, label, ticks, bubble = true, format = String, disabled, feel = "direct", name, className }: SliderProps) {
  const [vals, set] = useControllable(value, defaultValue, onValueChange);
  const [active, setActive] = React.useState<number | null>(null);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  const pct = (n: number) => ((n - min) / (max - min)) * 100;
  const lo = vals.length > 1 ? Math.min(...vals) : min;
  const hi = vals.length > 1 ? Math.max(...vals) : vals[0]!;
  const tickList = ticks === true ? Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, i) => min + i * step).filter((_, i, a) => a.length <= 21 || i % Math.ceil(a.length / 20) === 0) : Array.isArray(ticks) ? ticks : [];
  const springCfg = feel === "weighted" ? { stiffness: 120, damping: 18, mass: 1.4 } : { stiffness: 900, damping: 60 };

  return (
    <div className={cn("flex flex-col gap-3", disabled && "opacity-50", className)}>
      {label && (
        <div className="flex justify-between text-sm">
          <span className="font-medium">{label}</span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">{vals.map(format).join(" – ")}</span>
        </div>
      )}
      <div className="relative h-5" dir="ltr">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-muted">
          <SpringBar from={pct(lo)} to={pct(hi)} cfg={springCfg} reduce={reduce} />
        </div>
        {tickList.map((t) => (
          <span key={t} aria-hidden="true" className={cn("absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full", t >= lo && t <= hi ? "bg-primary-foreground/70" : "bg-muted-foreground/40")} style={{ left: `${pct(t)}%` }} />
        ))}
        {vals.map((n, i) => (
          <React.Fragment key={i}>
            <input
              type="range"
              name={name}
              min={min}
              max={max}
              step={step}
              value={n}
              disabled={disabled}
              aria-label={vals.length > 1 ? `${label ?? "Value"} ${i === 0 ? "minimum" : "maximum"}` : label}
              aria-valuetext={format(n)}
              onChange={(e) => {
                let next = Number(e.target.value);
                if (vals.length > 1) next = i === 0 ? Math.min(next, vals[1]!) : Math.max(next, vals[0]!);
                if (next !== n) fb.tick();
                const copy = [...vals];
                copy[i] = next;
                set(copy);
              }}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onPointerUp={() => onValueCommit?.(vals)}
              onKeyUp={() => onValueCommit?.(vals)}
              className="slider-input pointer-events-none absolute inset-0 z-10 w-full appearance-none bg-transparent opacity-0 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-grab"
              style={{ zIndex: vals.length > 1 && i === 0 && n >= max - step ? 20 : undefined }}
            />
            <SpringThumb left={pct(n)} active={active === i} cfg={springCfg} reduce={reduce} tempo={tempo} label={bubble && active === i ? format(n) : null} />
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

function SpringBar({ from, to, cfg, reduce }: { from: number; to: number; cfg: object; reduce: boolean }) {
  const a = useSpring(from, cfg);
  const b = useSpring(to, cfg);
  React.useEffect(() => void (reduce ? a.jump(from) : a.set(from)), [from, a, reduce]);
  React.useEffect(() => void (reduce ? b.jump(to) : b.set(to)), [to, b, reduce]);
  const left = useTransform(a, (v) => `${v}%`);
  const width = useTransform(() => `${b.get() - a.get()}%`);
  return <motion.span className="absolute inset-y-0 rounded-full bg-primary" style={{ left, width }} />;
}

function SpringThumb({ left, active, cfg, reduce, tempo, label }: { left: number; active: boolean; cfg: object; reduce: boolean; tempo: number; label: string | null }) {
  const x = useSpring(left, cfg);
  React.useEffect(() => void (reduce ? x.jump(left) : x.set(left)), [left, x, reduce]);
  const l = useTransform(x, (v) => `${v}%`);
  return (
    <motion.span aria-hidden="true" className="pointer-events-none absolute top-1/2 z-0 -translate-x-1/2 -translate-y-1/2" style={{ left: l }}>
      <motion.span className={cn("block size-[18px] rounded-full border-2 border-primary bg-background shadow-sm", active && "outline-2 outline-offset-2 outline-ring")} animate={{ scale: active && !reduce ? 1.15 : 1 }} transition={pace(spring.snappy, tempo)} />
      <AnimatePresence>
        {label && (
          <motion.span className="absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap text-background tabular-nums" initial={{ opacity: 0, y: reduce ? 0 : 4, scale: reduce ? 1 : 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={pace(spring.snappy, tempo)}>
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.span>
  );
}

/* ── SegmentedControl ─────────────────────────────────────────────────────── */

export interface SegmentedControlProps {
  options: { value: string; label: React.ReactNode; icon?: React.ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  label: string;
  /** "pill" (gliding pill), "underline", "glass" (lens that grows while dragged), "brutal". @default "pill" */
  skin?: "pill" | "underline" | "glass" | "brutal";
  /** Drag the pill across options; it snaps to the nearest one on release. @default true */
  draggable?: boolean;
  size?: "sm" | "md";
  name?: string;
  className?: string;
}

/** Radio group semantics (arrow keys move and select). The indicator glides; on fine pointers it can be dragged and snaps by position. */
export function SegmentedControl({ options, value, defaultValue, onValueChange, label, skin = "pill", draggable = true, size = "md", name, className }: SegmentedControlProps) {
  const [v, set] = useControllable(value, defaultValue ?? options[0]?.value ?? "", onValueChange);
  const group = React.useId();
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  const wrap = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const t = reduce ? { duration: 0 } : pace(spring.snappy, tempo);
  const pick = (val: string) => val !== v && (set(val), fb.tick());

  const onDrag = (e: React.PointerEvent) => {
    if (!draggable || reduce || e.pointerType !== "mouse" || !wrap.current) return;
    const box = wrap.current.getBoundingClientRect();
    const idx = Math.max(0, Math.min(options.length - 1, Math.floor(((e.clientX - box.left) / box.width) * options.length)));
    pick(options[idx]!.value);
  };

  return (
    <div
      ref={wrap}
      role="radiogroup"
      aria-label={label}
      onPointerDown={(e) => (setDragging(true), (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId))}
      onPointerMove={(e) => dragging && onDrag(e)}
      onPointerUp={() => setDragging(false)}
      className={cn(
        "relative inline-grid touch-none select-none",
        skin === "pill" && "rounded-lg bg-muted p-1",
        skin === "glass" && "rounded-full border border-white/10 bg-white/5 p-1 backdrop-blur-md",
        skin === "underline" && "border-b border-border",
        skin === "brutal" && "border-2 border-foreground p-1",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const on = o.value === v;
        return (
          <label key={o.value} className={cn("relative flex cursor-pointer items-center justify-center gap-1.5 px-3 font-medium whitespace-nowrap transition-colors duration-(--duration-fast)", size === "sm" ? "h-7 text-xs" : "h-8 text-sm", on ? "text-foreground" : "text-muted-foreground hover:text-foreground", skin === "underline" && "h-10")}>
            <input type="radio" name={name ?? group} value={o.value} checked={on} onChange={() => pick(o.value)} className="peer sr-only" />
            {on && (
              <motion.span
                layoutId={`${group}-seg`}
                aria-hidden="true"
                className={cn(
                  "absolute",
                  skin === "pill" && "inset-0 rounded-md bg-background shadow-sm",
                  skin === "glass" && "inset-0 rounded-full bg-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]",
                  skin === "underline" && "inset-x-2 -bottom-px h-0.5 rounded-full bg-primary",
                  skin === "brutal" && "inset-0 bg-foreground",
                )}
                animate={{ scale: dragging && skin === "glass" && !reduce ? 1.08 : 1 }}
                transition={t}
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 rounded-md peer-focus-visible:outline-2 peer-focus-visible:outline-ring" />
            <span className={cn("relative flex items-center gap-1.5 [&>svg]:size-4", skin === "brutal" && on && "text-background")}>
              {o.icon}
              {o.label}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/* ── ToggleGroup ──────────────────────────────────────────────────────────── */

export interface ToggleGroupProps {
  items: { value: string; label: string; icon?: React.ReactNode }[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  /** "multiple" (e.g. bold/italic) or "single" (deselectable). @default "multiple" */
  type?: "multiple" | "single";
  label: string;
  /** Show only icons (labels become tooltips + accessible names). */
  iconOnly?: boolean;
  className?: string;
}

/** Toolbar pattern: one tab stop, arrow keys move focus, Space/Enter toggles (aria-pressed). */
export function ToggleGroup({ items, value, defaultValue = [], onValueChange, type = "multiple", label, iconOnly, className }: ToggleGroupProps) {
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const [focus, setFocus] = React.useState(0);
  const refs = React.useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  return (
    <div role="toolbar" aria-label={label} className={cn("inline-flex gap-0.5 rounded-lg border border-border p-0.5", className)}>
      {items.map((it, i) => {
        const on = v.includes(it.value);
        return (
          <button
            key={it.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            tabIndex={i === focus ? 0 : -1}
            aria-pressed={on}
            aria-label={iconOnly ? it.label : undefined}
            title={iconOnly ? it.label : undefined}
            onFocus={() => setFocus(i)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : e.key === "Home" ? -i : e.key === "End" ? items.length - 1 - i : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + items.length) % items.length;
              refs.current[n]?.focus();
            }}
            onClick={() => {
              fb.tick();
              set(type === "single" ? (on ? [] : [it.value]) : on ? v.filter((x) => x !== it.value) : [...v, it.value]);
            }}
            className="relative grid h-8 min-w-8 place-items-center rounded-md px-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring aria-pressed:text-foreground"
          >
            <AnimatePresence initial={false}>{on && <motion.span aria-hidden="true" className="absolute inset-0 rounded-md bg-accent" initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduce ? 1 : 0.8 }} transition={pace(spring.snappy, tempo)} />}</AnimatePresence>
            <span className="relative flex items-center gap-1.5 [&>svg]:size-4">
              {it.icon}
              {!iconOnly && it.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Rating ───────────────────────────────────────────────────────────────── */

export interface RatingProps {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  max?: number;
  /** Allow half steps (pointer on the left half; arrow keys step by 0.5). */
  allowHalf?: boolean;
  /** "star", "heart", "emoji" (five faces), "dot" (minimal), "hanko" (red seals). @default "star" */
  shape?: "star" | "heart" | "emoji" | "dot" | "hanko";
  label?: string;
  readOnly?: boolean;
  size?: number;
  className?: string;
}

const FACES = ["😞", "🙁", "😐", "🙂", "😄"];

/** Slider semantics (arrow keys, Home/End, value text). Hover previews without committing; the chosen item pops. */
export function Rating({ value, defaultValue = 0, onValueChange, max = 5, allowHalf, shape = "star", label = "Rating", readOnly, size = 24, className }: RatingProps) {
  const [v, set] = useControllable(value, defaultValue, onValueChange);
  const [hover, setHover] = React.useState<number | null>(null);
  const [popped, setPopped] = React.useState<number | null>(null);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const fb = useFeedback();
  const shown = hover ?? v;
  const stepBy = allowHalf ? 0.5 : 1;
  const commit = (n: number) => {
    if (readOnly) return;
    const next = n === v ? 0 : n;
    set(next);
    setPopped(Math.ceil(next));
    fb.tick();
  };
  return (
    <div
      role="slider"
      tabIndex={readOnly ? -1 : 0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={v}
      aria-valuetext={shape === "emoji" ? `${v} of ${max}` : `${v} out of ${max}`}
      aria-readonly={readOnly || undefined}
      onKeyDown={(e) => {
        if (readOnly) return;
        const n = { ArrowRight: v + stepBy, ArrowUp: v + stepBy, ArrowLeft: v - stepBy, ArrowDown: v - stepBy, Home: 0, End: max }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        set(Math.max(0, Math.min(max, n)));
        setPopped(Math.ceil(n));
        fb.tick();
      }}
      onPointerLeave={() => setHover(null)}
      className={cn("inline-flex gap-1 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring", className)}
    >
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const fill = Math.max(0, Math.min(1, shown - i));
        return (
          <motion.span
            key={n}
            aria-hidden="true"
            className={cn("relative grid place-items-center", !readOnly && "cursor-pointer")}
            style={{ width: size, height: size }}
            onPointerMove={(e) => {
              if (readOnly) return;
              const b = e.currentTarget.getBoundingClientRect();
              setHover(allowHalf && e.clientX - b.left < b.width / 2 ? n - 0.5 : n);
            }}
            onClick={() => commit(hover ?? n)}
            animate={popped === n && !reduce ? { scale: [1, 1.35, 1], rotate: shape === "hanko" ? [0, -10, -4] : 0 } : { scale: 1 }}
            transition={pace({ duration: duration.slow, ease: ease.emphasis }, tempo)}
            onAnimationComplete={() => popped === n && setPopped(null)}
          >
            <RatingGlyph shape={shape} index={i} fill={fill} size={size} hovering={hover !== null} />
          </motion.span>
        );
      })}
    </div>
  );
}

function RatingGlyph({ shape, index, fill, size, hovering }: { shape: NonNullable<RatingProps["shape"]>; index: number; fill: number; size: number; hovering: boolean }) {
  if (shape === "emoji") return <span className={cn("transition-[filter,opacity,transform] duration-(--duration-fast)", fill >= 1 ? "opacity-100" : "opacity-35 grayscale")} style={{ fontSize: size * 0.85 }}>{FACES[Math.min(index, FACES.length - 1)]}</span>;
  if (shape === "dot") return <span className={cn("block rounded-full transition-colors", fill >= 1 ? "bg-foreground" : fill > 0 ? "bg-foreground/50" : "bg-muted")} style={{ width: size * 0.4, height: size * 0.4 }} />;
  if (shape === "hanko")
    return (
      <span className={cn("grid size-full place-items-center rounded-[4px] border-2 text-[10px] font-bold transition-colors", fill > 0 ? "border-[var(--destructive)] text-[var(--destructive)]" : "border-muted text-transparent")} style={{ opacity: fill > 0 && fill < 1 ? 0.55 : 1 }}>
        印
      </span>
    );
  const d = shape === "heart" ? "M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.6 1.2 5.6 3.4C14 6.2 15.6 5 17.6 5 21 5 23.1 8.4 21.6 11.8 19.5 16.4 12 21 12 21z" : "M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z";
  const color = shape === "heart" ? "var(--destructive)" : "var(--chart-4)";
  const id = React.useId();
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={cn("overflow-visible transition-transform duration-(--duration-fast)", hovering && fill > 0 && "scale-110")}>
      <defs>
        <clipPath id={id}>
          <rect x="0" y="0" width={24 * fill} height="24" />
        </clipPath>
      </defs>
      <path d={d} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth="1.5" strokeLinejoin="round" />
      <path d={d} fill={color} clipPath={`url(#${id})`} stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}

/* ── ColorPicker ──────────────────────────────────────────────────────────── */

export interface ColorPickerProps {
  /** Hex (#rrggbb or #rrggbbaa). */
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  swatches?: string[];
  /** Show an alpha slider. */
  alpha?: boolean;
  /** Show contrast ratio against this colour (e.g. the background it'll sit on), with AA/AAA badges. */
  contrastWith?: string;
  label?: string;
  className?: string;
}

const clamp = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
function hexToRgba(hex: string) {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  return [0, 2, 4, 6].map((i) => (i === 6 && f.length < 8 ? 255 : parseInt(f.slice(i, i + 2), 16) || 0)) as [number, number, number, number];
}
const toHex = (n: number) => Math.round(n).toString(16).padStart(2, "0");
function rgbToHsv(r: number, g: number, b: number) {
  r /= 255;
  g /= 255;
  b /= 255;
  const mx = Math.max(r, g, b);
  const d = mx - Math.min(r, g, b);
  const h = d === 0 ? 0 : mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, mx === 0 ? 0 : d / mx, mx];
}
function hsvToRgb(h: number, s: number, v: number) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return (v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255;
  };
  return [f(5), f(3), f(1)];
}
function luminance([r, g, b]: number[]) {
  const c = [r!, g!, b!].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}

/** Saturation/value area + hue (+ alpha) built on sliders, hex input, native EyeDropper when available, swatches, and a live WCAG contrast readout. */
export function ColorPicker({ value, defaultValue = "#7c5cff", onValueChange, swatches = ["#7c5cff", "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#0a0a0a", "#fafafa"], alpha, contrastWith, label = "Colour", className }: ColorPickerProps) {
  const [hex, setHex] = useControllable(value, defaultValue, onValueChange);
  const [r, g, b, a] = hexToRgba(hex);
  const [hsv, setHsv] = React.useState(() => rgbToHsv(r, g, b));
  const [draft, setDraft] = React.useState(hex);
  const area = React.useRef<HTMLDivElement>(null);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  // Checked after mount so the server and first client render match.
  const [hasDropper, setHasDropper] = React.useState(false);
  React.useEffect(() => setHasDropper("EyeDropper" in window), []);

  React.useEffect(() => {
    setDraft(hex);
    const [nr, ng, nb] = hexToRgba(hex);
    const cur = hsvToRgb(hsv[0]!, hsv[1]!, hsv[2]!).map(Math.round);
    if (cur[0] !== nr || cur[1] !== ng || cur[2] !== nb) setHsv(rgbToHsv(nr, ng, nb));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hex]);

  const emit = (h: number, s: number, v: number, al = a) => {
    setHsv([h, s, v]);
    const [nr, ng, nb] = hsvToRgb(h, s, v);
    setHex(`#${toHex(nr!)}${toHex(ng!)}${toHex(nb!)}${alpha && al < 255 ? toHex(al) : ""}`);
  };
  const fromPointer = (e: React.PointerEvent) => {
    const box = area.current!.getBoundingClientRect();
    emit(hsv[0]!, clamp((e.clientX - box.left) / box.width), clamp(1 - (e.clientY - box.top) / box.height));
  };
  const ratio = contrastWith ? (() => {
    const l1 = luminance([r, g, b]);
    const l2 = luminance(hexToRgba(contrastWith));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  })() : null;

  return (
    <div className={cn("flex w-64 flex-col gap-3 rounded-xl border border-border bg-card p-3", className)} role="group" aria-label={label}>
      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(hsv[1]! * 100)}%, brightness ${Math.round(hsv[2]! * 100)}%`}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), fromPointer(e))}
        onPointerMove={(e) => e.buttons && fromPointer(e)}
        onKeyDown={(e) => {
          const st = e.shiftKey ? 0.1 : 0.01;
          const m: Record<string, [number, number]> = { ArrowRight: [st, 0], ArrowLeft: [-st, 0], ArrowUp: [0, st], ArrowDown: [0, -st] };
          const d = m[e.key];
          if (!d) return;
          e.preventDefault();
          emit(hsv[0]!, clamp(hsv[1]! + d[0]), clamp(hsv[2]! + d[1]));
        }}
        className="relative h-36 cursor-crosshair touch-none rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv[0]} 100% 50%))` }}
      >
        <motion.span aria-hidden="true" className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]" animate={{ left: `${hsv[1]! * 100}%`, top: `${(1 - hsv[2]!) * 100}%` }} transition={reduce ? { duration: 0 } : pace({ type: "spring" as const, stiffness: 900, damping: 50 }, tempo)} style={{ background: `#${toHex(r)}${toHex(g)}${toHex(b)}` }} />
      </div>
      <ColorTrack label="Hue" min={0} max={360} value={hsv[0]!} onChange={(h) => emit(h, hsv[1]!, hsv[2]!)} background="linear-gradient(to right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)" />
      {alpha && <ColorTrack label="Alpha" min={0} max={255} value={a} onChange={(al) => emit(hsv[0]!, hsv[1]!, hsv[2]!, al)} background={`linear-gradient(to right, transparent, rgb(${r} ${g} ${b})), repeating-conic-gradient(#808080 0 25%, #fff 0 50%) 0 0/8px 8px`} />}
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="size-8 shrink-0 rounded-md border border-border" style={{ background: hex }} />
        <input
          aria-label="Hex colour"
          value={draft}
          spellCheck={false}
          onChange={(e) => {
            setDraft(e.target.value);
            if (/^#?([0-9a-f]{6}|[0-9a-f]{8}|[0-9a-f]{3})$/i.test(e.target.value)) setHex(e.target.value.startsWith("#") ? e.target.value : `#${e.target.value}`);
          }}
          onBlur={() => setDraft(hex)}
          className="h-8 w-full min-w-0 rounded-md border border-input bg-background px-2 font-mono text-xs uppercase outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25"
        />
        {hasDropper && (
          <button
            type="button"
            aria-label="Pick a colour from the screen"
            onClick={async () => {
              try {
                const res = await new (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper().open();
                setHex(res.sRGBHex);
              } catch {
                /* cancelled */
              }
            }}
            className="grid size-8 shrink-0 place-items-center rounded-md border border-input hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m14 7 3 3M5 19l-1 1M17.5 3.5a2.1 2.1 0 0 1 3 3L9 18l-4 1 1-4z" />
            </svg>
          </button>
        )}
      </div>
      {swatches.length > 0 && (
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Swatches">
          {swatches.map((s) => {
            const on = s.toLowerCase() === hex.slice(0, 7).toLowerCase();
            return <button key={s} type="button" role="radio" aria-checked={on} aria-label={s} onClick={() => setHex(s)} className={cn("size-6 rounded-md border border-border transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring", on && "ring-2 ring-foreground ring-offset-2 ring-offset-card")} style={{ background: s }} />;
          })}
        </div>
      )}
      {ratio !== null && (
        <div className="flex items-center justify-between rounded-md bg-muted/50 px-2 py-1.5 text-xs" aria-live="polite">
          <span>
            Contrast <span className="font-mono tabular-nums">{ratio.toFixed(2)}:1</span>
          </span>
          <span className="flex gap-1">
            {[["AA", 4.5], ["AAA", 7]].map(([n, min]) => (
              <span key={n} className={cn("rounded px-1.5 py-0.5 font-medium", ratio >= (min as number) ? "bg-[var(--chart-2)]/20 text-[var(--chart-2)]" : "bg-destructive/15 text-destructive line-through")}>
                {n}
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
}

function ColorTrack({ label, min, max, value, onChange, background }: { label: string; min: number; max: number; value: number; onChange: (n: number) => void; background: string }) {
  return (
    <div className="relative h-3 rounded-full" style={{ background }}>
      <input type="range" aria-label={label} min={min} max={max} value={Math.round(value)} onChange={(e) => onChange(Number(e.target.value))} className="peer absolute inset-0 w-full cursor-pointer opacity-0" />
      <span aria-hidden="true" className="pointer-events-none absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring" style={{ left: `${((value - min) / (max - min)) * 100}%` }} />
    </div>
  );
}

