"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

const PALETTE = ["var(--primary)", "var(--ring)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

type Shape = "square" | "circle" | "star" | "emoji";

export interface ConfettiOptions {
  /** Number of particles. */
  particleCount?: number;
  /** Spread angle in degrees. */
  spread?: number;
  /** Launch point as fractions of the viewport (0–1), or `"element"` to launch from `element`. Default: centre. */
  origin?: { x: number; y: number } | "element";
  /** Element used when `origin` is `"element"`. */
  element?: HTMLElement | null;
  /** Any CSS colours, including `var(--token)`. Defaults to the brand palette. */
  colors?: string[];
  /** One shape or a mix. */
  shapes?: Shape | Shape[];
  /** Character used by the `"emoji"` shape. */
  emoji?: string;
  /** Launch angle in degrees (90 = up). */
  angle?: number;
  /** Initial particle speed. */
  startVelocity?: number;
}

/** canvas-confetti only accepts hex, so theme tokens are resolved to computed colours first. */
function toHex(color: string): string | null {
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const computed = getComputedStyle(probe).color;
  probe.remove();
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  if (!ctx || !computed) return null;
  ctx.fillStyle = computed;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Fire a burst. Does nothing under `prefers-reduced-motion` or on the server. */
export async function confetti(options: ConfettiOptions = {}): Promise<void> {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { default: fire } = await import("canvas-confetti");
  const {
    particleCount = 100,
    spread = 70,
    origin,
    element,
    colors = PALETTE,
    shapes = "square",
    emoji = "🎉",
    ...rest
  } = options;

  let point = { x: 0.5, y: 0.5 };
  if (origin === "element") {
    const r = element?.getBoundingClientRect();
    if (r) point = { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight };
  } else if (origin) {
    point = origin;
  }

  const list = Array.isArray(shapes) ? shapes : [shapes];
  const scalar = list.includes("emoji") ? 2 : 1;
  const hex = colors.map(toHex).filter((c): c is string => !!c);

  await fire({
    particleCount,
    spread,
    origin: point,
    colors: hex.length ? hex : undefined,
    shapes: list.map((s) => (s === "emoji" ? fire.shapeFromText({ text: emoji, scalar }) : s)),
    scalar,
    disableForReducedMotion: true,
    ...rest,
  });
}

export interface ConfettiHandle {
  /** Fire a burst, optionally overriding the options. */
  fire: (overrides?: ConfettiOptions) => void;
}

export interface ConfettiProps extends ConfettiOptions, Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Fire once when mounted. */
  fireOnMount?: boolean;
  children?: React.ReactNode;
  ref?: React.Ref<ConfettiHandle>;
}

/** Wrapper that exposes `fire()` through a ref. With `origin="element"` the burst launches from the wrapper. */
export function Confetti({
  particleCount,
  spread,
  origin,
  colors,
  shapes,
  emoji,
  angle,
  startVelocity,
  fireOnMount = false,
  children,
  ref,
  className,
  ...props
}: ConfettiProps) {
  const el = React.useRef<HTMLSpanElement>(null);
  const base = { particleCount, spread, origin, colors, shapes, emoji, angle, startVelocity };

  React.useImperativeHandle(ref, () => ({
    fire: (overrides) => void confetti({ ...base, element: el.current, ...overrides }),
  }));

  React.useEffect(() => {
    if (fireOnMount) void confetti({ ...base, element: el.current });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <span ref={el} className={cn("inline-block", className)} {...props}>
      {children}
    </span>
  );
}

export interface ConfettiButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, ConfettiOptions {}

/** Button preset: fires from its own centre on click. */
export function ConfettiButton({
  particleCount,
  spread,
  origin = "element",
  colors,
  shapes,
  emoji,
  angle,
  startVelocity,
  onClick,
  className,
  children,
  ...props
}: ConfettiButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg bg-foreground px-4 text-sm font-medium text-background transition-colors duration-(--duration-instant) hover:bg-foreground/90",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
      onClick={(e) => {
        onClick?.(e);
        void confetti({ particleCount, spread, origin, colors, shapes, emoji, angle, startVelocity, element: e.currentTarget });
      }}
      {...props}
    >
      {children}
    </button>
  );
}
