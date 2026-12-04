// Motion tokens (seconds, for Motion). Source of truth: docs/DEV.md. Mirror changes in tokens.css.
export const duration = { instant: 0.1, fast: 0.15, base: 0.25, slow: 0.4, hero: 0.7 } as const;

type Bezier = [number, number, number, number];

export const ease: { standard: Bezier; enter: Bezier; exit: Bezier } = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
};

export const spring = {
  snappy: { type: "spring", visualDuration: 0.3, bounce: 0 },
  gentle: { type: "spring", visualDuration: 0.5, bounce: 0.15 },
  playful: { type: "spring", visualDuration: 0.6, bounce: 0.3 },
} as const;

export const stagger = { base: 0.04, maxItems: 8 } as const;
export const distance = { reveal: 14 } as const;

/** Reduced motion: 150 ms opacity fade, no movement. */
export const reduced = { duration: 0.15, ease: ease.standard } as const;
