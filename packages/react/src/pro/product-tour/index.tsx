"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring } from "@/lib/motion";

export interface TourStep {
  id: string;
  /** CSS selector, element or getter. Omit for a centred step with no spotlight. */
  target?: string | HTMLElement | (() => HTMLElement | null);
  title: React.ReactNode;
  content: React.ReactNode;
  /** Preferred side of the target. `start` / `end` follow text direction. @default "bottom" */
  side?: "top" | "bottom" | "start" | "end";
  /** Space around the target inside the spotlight, in px. @default 8 */
  padding?: number;
}

export interface ProductTourLabels {
  next: string;
  back: string;
  skip: string;
  done: string;
  progress: (n: number, total: number) => string;
}

export interface ProductTourProps {
  steps: TourStep[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 0-based current step. */
  step?: number;
  defaultStep?: number;
  onStepChange?: (step: number) => void;
  /** Fired when the last step's button is pressed. */
  onComplete?: () => void;
  /** Fired when the tour is dismissed before the end (Skip or Esc). */
  onSkip?: (step: number) => void;
  labels?: Partial<ProductTourLabels>;
  /** Stop clicks reaching the highlighted element. @default true */
  blockTarget?: boolean;
  /** Corner radius of the spotlight, in px. @default 12 */
  spotlightRadius?: number;
}

const defaultLabels: ProductTourLabels = { next: "Next", back: "Back", skip: "Skip tour", done: "Done", progress: (n, t) => `Step ${n} of ${t}` };
const CARD_W = 320;
const GAP = 14;
const ring = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

type Box = { x: number; y: number; w: number; h: number };

function resolve(t: TourStep["target"]): HTMLElement | null {
  if (!t || typeof document === "undefined") return null;
  if (typeof t === "string") return document.querySelector<HTMLElement>(t);
  return typeof t === "function" ? t() : t;
}

/** Rounded rectangle as a fixed number of points, counter-clockwise (so it cuts a hole under the nonzero rule). */
function roundedPoints(b: Box, r: number): string[] {
  const rr = Math.max(0, Math.min(r, b.w / 2, b.h / 2));
  const N = 5;
  const pts: [number, number][] = [];
  const corner = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= N; i++) {
      const a = a0 + (Math.PI / 2) * (i / N);
      pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
    }
  };
  // clockwise in screen space: top-left → top-right → bottom-right → bottom-left
  corner(b.x + rr, b.y + rr, Math.PI);
  corner(b.x + b.w - rr, b.y + rr, Math.PI * 1.5);
  corner(b.x + b.w - rr, b.y + b.h - rr, 0);
  corner(b.x + rr, b.y + b.h - rr, Math.PI * 0.5);
  return pts.reverse().map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`);
}

function holePath(W: number, H: number, b: Box, r: number) {
  const hole = roundedPoints(b, r);
  return `polygon(0px 0px, ${W}px 0px, ${W}px ${H}px, 0px ${H}px, 0px 0px, ${hole.join(", ")}, ${hole[0]})`;
}

export function ProductTour({
  steps, open: openProp, defaultOpen = false, onOpenChange, step: stepProp, defaultStep = 0, onStepChange, onComplete, onSkip,
  labels, blockTarget = true, spotlightRadius = 12,
}: ProductTourProps) {
  const reduce = useReducedMotion();
  const L = { ...defaultLabels, ...labels };
  const uid = React.useId();
  const [openInner, setOpenInner] = React.useState(defaultOpen);
  const [stepInner, setStepInner] = React.useState(defaultStep);
  const open = openProp ?? openInner;
  const idx = Math.max(0, Math.min(steps.length - 1, stepProp ?? stepInner));
  const cur = steps[idx];
  const [mounted, setMounted] = React.useState(false);
  const [view, setView] = React.useState({ w: 0, h: 0 });
  const [box, setBox] = React.useState<Box | null>(null);
  const [cardSize, setCardSize] = React.useState({ w: CARD_W, h: 200 });
  const [rtl, setRtl] = React.useState(false);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const dir = React.useRef(1);

  React.useEffect(() => setMounted(true), []);

  const setOpen = (o: boolean) => { setOpenInner(o); onOpenChange?.(o); };
  const goTo = (n: number) => { dir.current = n >= idx ? 1 : -1; setStepInner(n); onStepChange?.(n); };
  const close = (completed: boolean) => {
    if (completed) onComplete?.(); else onSkip?.(idx);
    setOpen(false);
  };

  // Measure the target; follow it on scroll / resize.
  const measure = React.useCallback(() => {
    setView({ w: window.innerWidth, h: window.innerHeight });
    const el = resolve(cur?.target);
    if (!el) return setBox(null);
    const r = el.getBoundingClientRect();
    const p = cur?.padding ?? 8;
    setBox({ x: r.left - p, y: r.top - p, w: r.width + p * 2, h: r.height + p * 2 });
  }, [cur]);

  React.useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement as HTMLElement | null;
    return () => opener.current?.focus?.();
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    setRtl(getComputedStyle(document.documentElement).direction === "rtl");
    const el = resolve(cur?.target);
    el?.scrollIntoView({ block: "center", inline: "nearest", behavior: reduce ? "auto" : "smooth" });
    measure();
    const on = () => measure();
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, true);
    // smooth scroll settles over a few frames
    const t = window.setTimeout(measure, 400);
    return () => { window.removeEventListener("resize", on); window.removeEventListener("scroll", on, true); window.clearTimeout(t); };
  }, [open, idx, cur, measure, reduce]);

  React.useLayoutEffect(() => {
    if (open && cardRef.current) setCardSize({ w: cardRef.current.offsetWidth, h: cardRef.current.offsetHeight });
  }, [open, idx, view.w]);

  React.useEffect(() => { if (open) cardRef.current?.focus({ preventScroll: true }); }, [open, idx]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(false); }
      const next = rtl ? "ArrowLeft" : "ArrowRight", prev = rtl ? "ArrowRight" : "ArrowLeft";
      if (e.key === next) { e.preventDefault(); idx < steps.length - 1 ? goTo(idx + 1) : close(true); }
      if (e.key === prev && idx > 0) { e.preventDefault(); goTo(idx - 1); }
      if (e.key === "Tab" && cardRef.current) {
        const f = [...cardRef.current.querySelectorAll<HTMLElement>("button:not([disabled])")];
        const all = [cardRef.current, ...f];
        const i = all.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }); // eslint-disable-line react-hooks/exhaustive-deps

  if (!mounted || !open || !cur) return null;

  // Card placement
  const narrow = view.w < 640;
  const cw = Math.min(CARD_W, view.w - 24);
  let cx = (view.w - cw) / 2, cy = (view.h - cardSize.h) / 2;
  if (box && !narrow) {
    const want = cur.side ?? "bottom";
    const logical = want === "start" ? (rtl ? "right" : "left") : want === "end" ? (rtl ? "left" : "right") : want;
    const fits = {
      top: box.y - GAP - cardSize.h >= 8, bottom: box.y + box.h + GAP + cardSize.h <= view.h - 8,
      left: box.x - GAP - cw >= 8, right: box.x + box.w + GAP + cw <= view.w - 8,
    };
    const order = [logical, "bottom", "top", "right", "left"] as const;
    const side = order.find((s) => fits[s]) ?? "bottom";
    if (side === "top" || side === "bottom") { cx = box.x + box.w / 2 - cw / 2; cy = side === "top" ? box.y - GAP - cardSize.h : box.y + box.h + GAP; }
    else { cy = box.y + box.h / 2 - cardSize.h / 2; cx = side === "left" ? box.x - GAP - cw : box.x + box.w + GAP; }
    cx = Math.max(12, Math.min(cx, view.w - cw - 12));
    cy = Math.max(12, Math.min(cy, view.h - cardSize.h - 12));
  } else if (box && narrow) {
    cy = box.y + box.h / 2 > view.h / 2 ? 12 : view.h - cardSize.h - 12;
  }

  const px = rtl ? -(view.w - cx - cw) : cx;
  const hole = box ?? { x: view.w / 2, y: view.h / 2, w: 0, h: 0 };
  const clip = holePath(view.w, view.h, hole, box ? spotlightRadius : 0);
  const move = reduce ? { duration: 0 } : spring.gentle;
  const last = idx === steps.length - 1;
  const btn = "inline-flex h-9 items-center justify-center rounded-lg px-3 text-sm font-medium transition-colors duration-(--duration-instant)";

  return createPortal(
    <div className="fixed inset-0 z-[100]" dir={rtl ? "rtl" : "ltr"}>
      <motion.div aria-hidden="true" className="absolute inset-0 bg-foreground/55" initial={{ opacity: 0, clipPath: clip }}
        animate={{ opacity: 1, clipPath: clip }} transition={{ clipPath: move, opacity: { duration: reduce ? reducedTransition.duration : duration.base, ease: ease.enter } }} />
      {blockTarget && box && <div aria-hidden="true" className="absolute" style={{ left: box.x, top: box.y, width: box.w, height: box.h }} />}
      {!box && <div aria-hidden="true" className="absolute inset-0" />}

      <motion.div ref={cardRef} role="dialog" aria-modal="true" aria-labelledby={`${uid}-t`} aria-describedby={`${uid}-d`} tabIndex={-1}
        className="absolute start-0 top-0 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground shadow-xl shadow-foreground/10 focus-visible:outline-none"
        style={{ width: cw }} initial={{ opacity: 0, x: px, y: cy }} animate={{ opacity: 1, x: px, y: cy }} transition={{ x: move, y: move, opacity: { duration: duration.base } }}>
        <p className="sr-only" aria-live="polite">{L.progress(idx + 1, steps.length)}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={cur.id} initial={reduce ? { opacity: 0 } : { opacity: 0, y: distance.reveal / 2 * dir.current }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }} transition={reduce ? reducedTransition : spring.snappy}>
            <h2 id={`${uid}-t`} className="pe-6 text-base font-semibold tracking-tight">{cur.title}</h2>
            <div id={`${uid}-d`} className="mt-1.5 text-sm text-muted-foreground">{cur.content}</div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {steps.map((s, i) => <span key={s.id} className={cn("h-1.5 rounded-full transition-colors duration-(--duration-base)", i === idx ? "w-4 bg-primary" : i < idx ? "w-1.5 bg-primary/50" : "w-1.5 bg-border")} />)}
          </div>
          <span className="text-xs tabular-nums text-muted-foreground">{L.progress(idx + 1, steps.length)}</span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <button type="button" onClick={() => close(false)} className={cn(btn, "px-2 text-muted-foreground hover:text-foreground", ring)}>{L.skip}</button>
          <div className="flex gap-2">
            {idx > 0 && <button type="button" onClick={() => goTo(idx - 1)} className={cn(btn, "border border-border bg-background hover:bg-muted", ring)}>{L.back}</button>}
            <button type="button" onClick={() => (last ? close(true) : goTo(idx + 1))} className={cn(btn, "bg-primary text-primary-foreground hover:bg-primary/90", ring)}>{last ? L.done : L.next}</button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
