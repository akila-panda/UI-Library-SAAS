"use client";

import * as React from "react";
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import type { PanInfo } from "motion/react";
import { cn } from "@/lib/utils";
import { useFinePointer, usePrefersReducedMotion } from "@/lib/hooks";
import { duration, ease, pace, spring } from "@/lib/motion";
import { useTempo } from "@/components/ui/animated-button";
import { Card } from "@/components/ui/card";
import type { CardSkin } from "@/components/ui/card";
import { Odometer } from "@/components/ui/kinetic-text";

/* ── 1. Holo tilt card (tilt + glare + depth layers) ─────────────────────── */

export interface HoloCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Max tilt in degrees. @default 12 */
  maxTilt?: number;
  /** Rainbow foil sheen on top of the glare. @default false */
  foil?: boolean;
  skin?: CardSkin;
}

/**
 * Tilts toward the pointer with a moving glare. Children marked `data-depth="1..3"` float above the
 * surface for parallax. Settles back on a gentle spring. Flat on touch and reduced motion.
 */
export function HoloCard({ maxTilt = 12, foil = false, skin = "elevated", className, children, ...props }: HoloCardProps) {
  const reduce = usePrefersReducedMotion();
  const fine = useFinePointer();
  const tempo = useTempo();
  const live = fine && !reduce;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, pace(spring.gentle, tempo));
  const sy = useSpring(py, pace(spring.gentle, tempo));
  const rotateX = useTransform(sy, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(sx, [0, 1], [-maxTilt, maxTilt]);
  const gx = useTransform(sx, (v) => `${v * 100}%`);
  const gy = useTransform(sy, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgb(255 255 255 / 0.28), transparent 55%)`;
  const sheen = useMotionTemplate`linear-gradient(115deg, transparent 20%, color-mix(in oklch, var(--chart-1) 35%, transparent) ${gx}, color-mix(in oklch, var(--chart-2) 35%, transparent), transparent 80%)`;
  return (
    <div
      className="group/holo [perspective:1000px]"
      onPointerMove={(e) => {
        if (!live || e.pointerType !== "mouse") return;
        const b = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - b.left) / b.width);
        py.set((e.clientY - b.top) / b.height);
      }}
      onPointerLeave={() => {
        px.set(0.5);
        py.set(0.5);
      }}
    >
      <motion.div style={live ? { rotateX, rotateY, transformStyle: "preserve-3d" } : undefined} className="relative">
        <Card skin={skin} className={cn("[transform-style:preserve-3d] [&_[data-depth='1']]:[transform:translateZ(20px)] [&_[data-depth='2']]:[transform:translateZ(40px)] [&_[data-depth='3']]:[transform:translateZ(60px)]", className)} {...props}>
          {children}
          {live && (
            <>
              <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-(--duration-base) group-hover/holo:opacity-100" style={{ background: glare }} />
              {foil && <motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 mix-blend-color-dodge transition-opacity duration-(--duration-base) group-hover/holo:opacity-70" style={{ background: sheen }} />}
            </>
          )}
        </Card>
      </motion.div>
    </div>
  );
}

/* ── 2. Flip card ─────────────────────────────────────────────────────────── */

export interface FlipCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  front: React.ReactNode;
  back: React.ReactNode;
  /** "hover" flips on hover/focus; "click" toggles (a button). @default "click" */
  trigger?: "hover" | "click";
  /** @default "y" */
  axis?: "x" | "y";
  skin?: CardSkin;
  /** Controlled state. */
  flipped?: boolean;
  onFlippedChange?: (f: boolean) => void;
}

/** Two faces in one grid cell that turn over on a playful spring. Crossfades under reduced motion. */
export function FlipCard({ front, back, trigger = "click", axis = "y", skin = "elevated", flipped: controlled, onFlippedChange, className, ...props }: FlipCardProps) {
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const [inner, setInner] = React.useState(false);
  const flipped = controlled ?? inner;
  const set = (f: boolean) => {
    setInner(f);
    onFlippedChange?.(f);
  };
  const rot = axis === "y" ? "rotateY" : "rotateX";
  const face = "col-start-1 row-start-1 [backface-visibility:hidden]";
  const t = reduce ? { duration: duration.fast } : pace(spring.playful, tempo);
  const hoverProps = trigger === "hover" ? { onPointerEnter: () => set(true), onPointerLeave: () => set(false), onFocus: () => set(true), onBlur: () => set(false), tabIndex: 0 } : {};
  const Wrap = trigger === "click" ? "button" : "div";
  return (
    <div className={cn("[perspective:1200px]", className)} {...props}>
      <Wrap
        type={trigger === "click" ? "button" : undefined}
        aria-pressed={trigger === "click" ? flipped : undefined}
        onClick={trigger === "click" ? () => set(!flipped) : undefined}
        className="grid w-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-xl"
        {...hoverProps}
      >
        <motion.div className={face} initial={false} animate={reduce ? { opacity: flipped ? 0 : 1 } : { [rot]: flipped ? 180 : 0 }} transition={t} aria-hidden={flipped || undefined}>
          <Card skin={skin} className="h-full">{front}</Card>
        </motion.div>
        <motion.div className={face} initial={false} animate={reduce ? { opacity: flipped ? 1 : 0 } : { [rot]: flipped ? 0 : -180 }} transition={t} aria-hidden={!flipped || undefined}>
          <Card skin={skin} className="h-full">{back}</Card>
        </motion.div>
      </Wrap>
    </div>
  );
}

/* ── 3. Expandable card (card → detail panel, shared layout) ──────────────── */

export interface ExpandableCardProps {
  /** Compact view (also rendered at the top of the expanded panel). */
  summary: React.ReactNode;
  /** Extra content shown only when expanded. */
  details: React.ReactNode;
  /** Media shared between both views (morphs size and position). */
  media?: React.ReactNode;
  skin?: CardSkin;
  className?: string;
}

/** Click to morph the card into a centred panel (shared layout); Escape, the backdrop or Close returns it. Focus moves in and back. */
export function ExpandableCard({ summary, details, media, skin = "elevated", className }: ExpandableCardProps) {
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const close = React.useRef<HTMLButtonElement>(null);
  const t = reduce ? { duration: duration.fast } : pace(spring.spatial.panel, tempo);
  React.useEffect(() => {
    if (!open) return;
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <motion.button
        ref={trigger}
        layoutId={reduce ? undefined : `${id}-card`}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        transition={t}
        className={cn("block w-full overflow-hidden rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-ring", open && "invisible", className)}
      >
        <Card skin={skin} interaction="lift">
          {media && <motion.div layoutId={reduce ? undefined : `${id}-media`} transition={t} className="-mx-5 -mt-5 mb-4 overflow-hidden">{media}</motion.div>}
          {summary}
        </Card>
      </motion.button>
      <AnimatePresence onExitComplete={() => trigger.current?.focus()}>
        {open && (
          <div className="fixed inset-0 z-50 grid place-items-center p-4">
            <motion.div className="absolute inset-0 bg-background/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: duration.base }} onClick={() => setOpen(false)} />
            <motion.div role="dialog" aria-modal="true" layoutId={reduce ? undefined : `${id}-card`} transition={t} className="relative w-full max-w-lg overflow-hidden rounded-2xl" initial={reduce ? { opacity: 0 } : undefined} animate={reduce ? { opacity: 1 } : undefined} exit={reduce ? { opacity: 0 } : undefined}>
              <Card skin={skin} className="max-h-[85vh] overflow-y-auto">
                {media && <motion.div layoutId={reduce ? undefined : `${id}-media`} transition={t} className="-mx-5 -mt-5 mb-4 overflow-hidden">{media}</motion.div>}
                {summary}
                <motion.div initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.15, duration: duration.base } }} exit={{ opacity: 0, transition: { duration: duration.instant } }} className="mt-4">
                  {details}
                </motion.div>
                <button ref={close} type="button" onClick={() => setOpen(false)} className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur hover:bg-muted" aria-label="Close">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </button>
              </Card>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ── 4. Reveal card (hover/focus slides up the hidden layer) ──────────────── */

export interface RevealCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shown at rest. */
  cover: React.ReactNode;
  /** Slides up over the cover on hover or focus-within. */
  reveal: React.ReactNode;
  skin?: CardSkin;
}

export function RevealCard({ cover, reveal, skin = "elevated", className, ...props }: RevealCardProps) {
  return (
    <Card skin={skin} className={cn("group/reveal p-0", className)} {...props}>
      <div className="relative h-full min-h-48">
        <div className="h-full p-5 transition-[filter,opacity] duration-(--duration-slow) group-hover/reveal:opacity-40 group-hover/reveal:blur-[2px] group-focus-within/reveal:opacity-40">{cover}</div>
        <div className="absolute inset-x-0 bottom-0 translate-y-[calc(100%-3rem)] bg-card/95 p-5 backdrop-blur transition-transform duration-(--duration-slow) ease-(--ease-emphasis) group-hover/reveal:translate-y-0 group-focus-within/reveal:translate-y-0 motion-reduce:transition-none">
          {reveal}
        </div>
      </div>
    </Card>
  );
}

/* ── 5. Card stack (swipe deck) ───────────────────────────────────────────── */

export interface CardStackProps<T> {
  items: T[];
  render: (item: T) => React.ReactNode;
  /** Called when the top card is dismissed, with the direction. */
  onDismiss?: (item: T, dir: "left" | "right") => void;
  /** Cards visible behind the top one. @default 2 */
  depth?: number;
  skin?: CardSkin;
  className?: string;
  /** Accessible labels for the keyboard buttons. */
  labels?: [string, string];
}

/** A fanned deck: drag the top card past the threshold (or use the buttons / arrow keys) to dismiss it; the rest move up. */
export function CardStack<T>({ items, render, onDismiss, depth = 2, skin = "elevated", className, labels = ["Skip", "Accept"] }: CardStackProps<T>) {
  const [index, setIndex] = React.useState(0);
  const [exitDir, setExitDir] = React.useState<1 | -1>(1);
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const visible = items.slice(index, index + depth + 1);
  const dismiss = (dir: 1 | -1) => {
    const item = items[index];
    if (item === undefined) return;
    setExitDir(dir);
    onDismiss?.(item, dir > 0 ? "right" : "left");
    setIndex((i) => i + 1);
  };
  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div
        className="relative grid h-64 w-full max-w-sm"
        tabIndex={0}
        role="group"
        aria-roledescription="card stack"
        aria-label={`${Math.max(0, items.length - index)} cards left`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") dismiss(-1);
          else if (e.key === "ArrowRight") dismiss(1);
        }}
      >
        <AnimatePresence initial={false} custom={exitDir}>
          {visible
            .map((item, k) => (
              <motion.div
                key={index + k}
                custom={exitDir}
                className="col-start-1 row-start-1 touch-pan-y"
                style={{ zIndex: depth + 1 - k }}
                drag={k === 0 && !reduce ? "x" : false}
                dragSnapToOrigin
                dragElastic={0.6}
                onDragEnd={(_, info: PanInfo) => {
                  if (Math.abs(info.offset.x) > 110 || Math.abs(info.velocity.x) > 600) dismiss(info.offset.x > 0 ? 1 : -1);
                }}
                initial={{ scale: 1 - (k + 1) * 0.05, y: (k + 1) * 14, opacity: 0 }}
                animate={{ scale: 1 - k * 0.05, y: k * 14, opacity: k > depth - 1 ? 0 : 1, rotate: 0 }}
                variants={{ out: (dir: number) => (reduce ? { opacity: 0, transition: { duration: duration.fast } } : { x: dir * 420, rotate: dir * 18, opacity: 0, transition: pace({ duration: duration.slow, ease: ease.exit }, tempo) }) }}
                exit="out"
                transition={pace(spring.spatial.small, tempo)}
                whileDrag={{ cursor: "grabbing", rotate: 0 }}
              >
                <Card skin={skin} className="h-full select-none" aria-hidden={k > 0 || undefined}>
                  {render(item)}
                </Card>
              </motion.div>
            ))
            .reverse()}
        </AnimatePresence>
        {index >= items.length && <p className="col-start-1 row-start-1 self-center text-center text-sm text-muted-foreground">All caught up</p>}
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => dismiss(-1)} disabled={index >= items.length} className="h-9 rounded-full border border-border px-4 text-sm disabled:opacity-40">
          {labels[0]}
        </button>
        <button type="button" onClick={() => dismiss(1)} disabled={index >= items.length} className="h-9 rounded-full bg-primary px-4 text-sm text-primary-foreground disabled:opacity-40">
          {labels[1]}
        </button>
      </div>
    </div>
  );
}

/* ── 6. Payment card visual ───────────────────────────────────────────────── */

export interface PaymentCardProps extends React.HTMLAttributes<HTMLDivElement> {
  holder: string;
  /** Only the last four digits are shown. */
  last4: string;
  expiry: string;
  brand?: React.ReactNode;
  /** Back-face content (limit, spend). Clicking flips the card. */
  back?: React.ReactNode;
  /** Surface gradient. Defaults to theme tokens. */
  surface?: string;
}

/** A tilting card visual with a moving sheen that flips to show its back. Never displays a full number. */
export function PaymentCard({ holder, last4, expiry, brand, back, surface = "linear-gradient(135deg, var(--primary), color-mix(in oklch, var(--primary) 40%, var(--foreground)))", className, ...props }: PaymentCardProps) {
  const face = (children: React.ReactNode) => (
    <div className="relative aspect-[1.586] w-full overflow-hidden rounded-2xl p-5 text-white shadow-[0_20px_40px_-20px_rgb(0_0_0/0.5)]" style={{ background: surface }}>
      <div className="pointer-events-none absolute -top-1/2 -right-1/4 size-[120%] rounded-full bg-white/10 blur-2xl" />
      {children}
    </div>
  );
  const frontFace = face(
    <div className="relative flex h-full flex-col justify-between">
      <div className="flex items-start justify-between">
        <span className="h-7 w-10 rounded-md bg-[linear-gradient(135deg,#e6d4a3,#b8975a)] shadow-inner" aria-hidden="true" />
        <span className="text-sm font-semibold">{brand}</span>
      </div>
      <div className="font-mono text-lg tracking-[0.18em]" aria-label={`Card ending ${last4}`}>
        •••• •••• •••• {last4}
      </div>
      <div className="flex justify-between text-xs uppercase opacity-90">
        <span>{holder}</span>
        <span>{expiry}</span>
      </div>
    </div>,
  );
  if (!back)
    return (
      <HoloCard skin="outline" className={cn("border-0 bg-transparent p-0", className)} {...props}>
        {frontFace}
      </HoloCard>
    );
  return <FlipCard className={className} skin="outline" front={<div className="-m-5">{frontFace}</div>} back={<div className="-m-5">{face(back)}</div>} />;
}

/* ── 7. Pricing card (period toggle rolls the price) ──────────────────────── */

export interface PricingCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  name: string;
  monthly: number;
  yearly: number;
  currency?: string;
  features: string[];
  cta?: React.ReactNode;
  featured?: boolean;
  /** Controlled billing period (share one toggle across cards). */
  period?: "monthly" | "yearly";
  onPeriodChange?: (p: "monthly" | "yearly") => void;
  description?: string;
}

/** Price digits roll when the billing period changes; the yearly saving badge pops in; features stagger in on view. */
export function PricingCard({ name, monthly, yearly, currency = "USD", features, cta, featured, period: controlled, onPeriodChange, description, className, ...props }: PricingCardProps) {
  const [inner, setInner] = React.useState<"monthly" | "yearly">("monthly");
  const period = controlled ?? inner;
  const reduce = usePrefersReducedMotion();
  const tempo = useTempo();
  const price = period === "monthly" ? monthly : Math.round(yearly / 12);
  const saving = Math.round((1 - yearly / (monthly * 12)) * 100);
  return (
    <Card skin={featured ? "halo" : "elevated"} interaction={featured ? "glow" : "lift"} className={className} {...props}>
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">{name}</h3>
        <AnimatePresence>
          {period === "yearly" && saving > 0 && (
            <motion.span initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} transition={pace(spring.playful, tempo)} className="rounded-full bg-primary/12 px-2 py-0.5 text-xs font-medium text-primary">
              Save {saving}%
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-4 flex items-baseline gap-1">
        <Odometer value={price} format={{ style: "currency", currency, maximumFractionDigits: 0 }} className="text-4xl font-semibold tracking-tight" />
        <span className="text-sm text-muted-foreground">/mo</span>
      </div>
      {!controlled && (
        <div className="mt-3 inline-flex rounded-lg bg-muted p-0.5 text-xs" role="radiogroup" aria-label="Billing period">
          {(["monthly", "yearly"] as const).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={period === p} onClick={() => (setInner(p), onPeriodChange?.(p))} className="rounded-md px-2.5 py-1 capitalize text-muted-foreground aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-sm">
              {p}
            </button>
          ))}
        </div>
      )}
      <ul className="mt-5 flex flex-col gap-2 text-sm">
        {features.map((f, i) => (
          <motion.li key={f} className="flex items-start gap-2" initial={{ opacity: 0, x: reduce ? 0 : -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={pace({ duration: duration.base, ease: ease.enter, delay: i * 0.05 }, tempo)}>
            <svg viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m3.5 8.5 3 3 6-7" />
            </svg>
            {f}
          </motion.li>
        ))}
      </ul>
      {cta && <div className="mt-6">{cta}</div>}
    </Card>
  );
}

/* ── 8. Feature card (illustration plays on hover/focus) ──────────────────── */

export interface FeatureCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  /** Receives `active` (hovered or focused) so the illustration animates only then. */
  illustration: (active: boolean) => React.ReactNode;
  skin?: CardSkin;
}

/** A feature tile whose illustration comes alive on hover or keyboard focus and rests otherwise. */
export function FeatureCard({ title, description, illustration, skin = "plain", className, ...props }: FeatureCardProps) {
  const [active, setActive] = React.useState(false);
  return (
    <div onPointerEnter={() => setActive(true)} onPointerLeave={() => setActive(false)} onFocus={() => setActive(true)} onBlur={() => setActive(false)}>
      <Card skin={skin} interaction="spotlight" className={cn("flex flex-col gap-4", className)} {...props}>
        <div className="grid h-32 place-items-center overflow-hidden rounded-lg bg-muted/50">{illustration(active)}</div>
        <div>
          <h3 className="font-semibold">{title}</h3>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </Card>
    </div>
  );
}
