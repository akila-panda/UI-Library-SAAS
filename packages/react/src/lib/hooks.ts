"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  Shared IntersectionObserver pool                                          */
/* -------------------------------------------------------------------------- */

type Listener = (entry: IntersectionObserverEntry) => void;

interface PoolEntry {
  io: IntersectionObserver;
  listeners: Map<Element, Set<Listener>>;
  last: Map<Element, IntersectionObserverEntry>;
}

/** One observer per (rootMargin, threshold) pair, shared by every subscriber. */
const pool = new Map<string, PoolEntry>();

function observe(el: Element, rootMargin: string, threshold: number, listener: Listener): () => void {
  const key = `${rootMargin}|${threshold}`;
  let entry = pool.get(key);
  if (!entry) {
    const listeners = new Map<Element, Set<Listener>>();
    const last = new Map<Element, IntersectionObserverEntry>();
    const io = new IntersectionObserver(
      (records) => {
        for (const record of records) {
          last.set(record.target, record);
          listeners.get(record.target)?.forEach((fn) => fn(record));
        }
      },
      { rootMargin, threshold },
    );
    entry = { io, listeners, last };
    pool.set(key, entry);
  }
  const current = entry;
  let set = current.listeners.get(el);
  if (!set) {
    set = new Set();
    current.listeners.set(el, set);
    current.io.observe(el);
  } else {
    // Element already observed: replay the latest state to the new subscriber.
    const cached = current.last.get(el);
    if (cached) listener(cached);
  }
  set.add(listener);

  return () => {
    const subscribers = current.listeners.get(el);
    if (!subscribers) return;
    subscribers.delete(listener);
    if (subscribers.size > 0) return;
    current.listeners.delete(el);
    current.last.delete(el);
    current.io.unobserve(el);
    if (current.listeners.size === 0) {
      current.io.disconnect();
      pool.delete(key);
    }
  };
}

/* -------------------------------------------------------------------------- */
/*  useInView                                                                 */
/* -------------------------------------------------------------------------- */

export interface UseInViewOptions {
  /** Stay `true` after the first time the element is seen. */
  once?: boolean;
  /** Margin around the viewport, as in IntersectionObserver. */
  rootMargin?: string;
  /** Fraction of the element that must be visible: 0–1, `"some"` (0) or `"all"` (1). */
  amount?: number | "some" | "all";
  /** Value before the first observation (and on the server). */
  initial?: boolean;
}

/** `true` while the element is in the viewport. Observers are shared per options key. */
export function useInView(ref: React.RefObject<Element | null>, options: UseInViewOptions = {}): boolean {
  const { once = false, rootMargin = "0px", amount = 0, initial = false } = options;
  const threshold = amount === "some" ? 0 : amount === "all" ? 1 : Math.min(1, Math.max(0, amount));
  const [inView, setInView] = React.useState(initial);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    // The listener can fire synchronously (cached replay) before `observe` returns,
    // so the unsubscribe handle lives on an object the closure can reach early.
    const handle: { off?: () => void; done?: boolean } = {};
    handle.off = observe(el, rootMargin, threshold, (entry) => {
      const entering =
        threshold === 0 ? entry.isIntersecting : entry.isIntersecting && entry.intersectionRatio >= threshold - 0.001;
      if (once) {
        if (!entering) return;
        setInView(true);
        handle.done = true;
        handle.off?.();
        return;
      }
      setInView(entering);
    });
    if (handle.done) handle.off();
    return handle.off;
  }, [ref, once, rootMargin, threshold]);

  return inView;
}

/* -------------------------------------------------------------------------- */
/*  Page visibility + active                                                  */
/* -------------------------------------------------------------------------- */

function subscribeVisibility(onChange: () => void) {
  document.addEventListener("visibilitychange", onChange);
  return () => document.removeEventListener("visibilitychange", onChange);
}

/** `false` while the tab is hidden. `true` on the server. */
export function usePageVisible(): boolean {
  return React.useSyncExternalStore(
    subscribeVisibility,
    () => !document.hidden,
    () => true,
  );
}

/**
 * `true` when the element is in view AND the tab is visible.
 * Every loop, canvas and rAF component pauses with this.
 */
export function useActive(ref: React.RefObject<Element | null>, options?: UseInViewOptions): boolean {
  const inView = useInView(ref, options);
  const visible = usePageVisible();
  return inView && visible;
}

/* -------------------------------------------------------------------------- */
/*  Media queries                                                             */
/* -------------------------------------------------------------------------- */

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * `true` when the user asked for reduced motion. Live-updating.
 * `false` on the server and during hydration, then the real value right after,
 * so markup that depends on it never mismatches.
 */
export function usePrefersReducedMotion(): boolean {
  return React.useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

const FINE_POINTER = "(hover: hover) and (pointer: fine)";

function subscribeFinePointer(onChange: () => void) {
  const mq = window.matchMedia(FINE_POINTER);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** `true` on devices with a mouse-like pointer that can hover. Live-updating. `false` on the server. */
export function useFinePointer(): boolean {
  return React.useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia(FINE_POINTER).matches,
    () => false,
  );
}

/* -------------------------------------------------------------------------- */
/*  Seeded randomness                                                         */
/* -------------------------------------------------------------------------- */

/** mulberry32: a tiny deterministic PRNG. Returns a function that yields numbers in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(seed: number | string): number {
  if (typeof seed === "number") return seed >>> 0;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Returns the nth value (0-based) of a seeded sequence, in [0, 1). Pure: the same index always gives the same value. */
export type SeededRandom = (index: number) => number;

/**
 * SSR-safe randomness. `random(i)` depends only on the seed and `i`, so it gives the same value
 * on the server, on the client, on re-renders and in Strict Mode. Never use Math.random in render.
 */
export function useSeededRandom(seed: number | string = 1): SeededRandom {
  return React.useMemo(() => {
    const base = hashSeed(seed);
    return (index: number) => {
      const next = mulberry32(base + Math.imul(index + 1, 0x9e3779b9));
      next(); // warm-up: decorrelates neighbouring indexes
      return next();
    };
  }, [seed]);
}

/* -------------------------------------------------------------------------- */
/*  Size + direction                                                          */
/* -------------------------------------------------------------------------- */

export interface Size {
  width: number;
  height: number;
}

/** Content-box size of an element, updated at most once per animation frame. `0 × 0` until measured. */
export function useResizeObserver(ref: React.RefObject<Element | null>): Size {
  const [size, setSize] = React.useState<Size>({ width: 0, height: 0 });

  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let raf = 0;
    let next: Size = { width: 0, height: 0 };
    const flush = () => {
      raf = 0;
      setSize((prev) => (prev.width === next.width && prev.height === next.height ? prev : next));
    };
    const ro = new ResizeObserver((entries) => {
      const rect = entries[entries.length - 1].contentRect;
      next = { width: rect.width, height: rect.height };
      if (!raf) raf = requestAnimationFrame(flush);
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);

  return size;
}

export type Direction = "ltr" | "rtl";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/** Text direction from the closest `[dir]` ancestor (falls back to computed style). Updates when `dir` changes. */
export function useDirection(ref: React.RefObject<Element | null>): Direction {
  const [dir, setDir] = React.useState<Direction>("ltr");

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const host = el.closest("[dir]") ?? document.documentElement;
    const read = () => {
      const attr = host.getAttribute("dir");
      setDir(attr === "rtl" || attr === "ltr" ? attr : getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr");
    };
    read();
    const mo = new MutationObserver(read);
    mo.observe(host, { attributes: true, attributeFilter: ["dir"] });
    return () => mo.disconnect();
  }, [ref]);

  return dir;
}
