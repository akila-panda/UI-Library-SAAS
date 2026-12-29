// Motion tokens v2 (seconds, for Motion). Mirror changes in tokens.css. Docs: /docs/motion-tokens.
// Rules: exits are faster than entrances; spatial springs may overshoot, effect springs never do;
// every token has a reduced-motion fallback (see `reduced`).

type Bezier = [number, number, number, number];

/** Durations. Each tier has fine steps (1 = shortest) for when the base value is close but not right. */
export const duration = {
  instant: 0.1,
  fast: 0.15,
  base: 0.25,
  slow: 0.4,
  hero: 0.7,
  steps: {
    short: [0.05, 0.1, 0.15, 0.2],
    medium: [0.25, 0.3, 0.35, 0.4],
    long: [0.45, 0.5, 0.55, 0.6],
    extraLong: [0.7, 0.8, 0.9, 1],
  },
} as const;

/** Easings, named by intent. */
export const ease: {
  standard: Bezier;
  enter: Bezier;
  exit: Bezier;
  emphasis: Bezier;
  emphasisEnter: Bezier;
  emphasisExit: Bezier;
  linear: Bezier;
} = {
  /** Moves between two on-screen states. */
  standard: [0.2, 0, 0, 1],
  /** Arrives on screen: starts fast, settles. */
  enter: [0, 0, 0.2, 1],
  /** Leaves the screen: starts slow, accelerates away. */
  exit: [0.4, 0, 1, 1],
  /** Hero moments: long, confident deceleration. */
  emphasis: [0.2, 0.8, 0.2, 1],
  emphasisEnter: [0.05, 0.7, 0.1, 1],
  emphasisExit: [0.3, 0, 0.8, 0.15],
  /** Progress that represents time (hold fills, countdowns). */
  linear: [0, 0, 1, 1],
};

/** Feedback curves for controls. */
export const feedback: { confirm: Bezier; reject: Bezier; press: Bezier; longPress: Bezier } = {
  /** Success pop: slight overshoot. */
  confirm: [0.34, 1.56, 0.64, 1],
  /** Error: quick, no overshoot (pair with a shake). */
  reject: [0.36, 0, 0.66, -0.56],
  /** Press-in: immediate response. */
  press: [0.2, 0, 0, 1],
  /** Hold-to-confirm fill: steady, slightly accelerating at the end. */
  longPress: [0.3, 0, 0.7, 0.4],
};

/** Scroll-linked curves (use as `ease` in useTransform or as a CSS timing function). */
export const scroll: { scrub: Bezier; sticky: Bezier; parallax: Bezier } = {
  /** Smooth reading-paced scrub. */
  scrub: [0.45, 0, 0.55, 1],
  /** Holds in the middle of the range (pinned headings). */
  sticky: [0.1, 0.9, 0.9, 0.1],
  /** Background layers. */
  parallax: [0, 0, 1, 1],
};

/** Stepped timing for mechanical effects (split-flap, odometer clicks, pixel reveals). */
export const steps = (count: number, position: "start" | "end" = "end") => `steps(${count}, ${position === "start" ? "jump-start" : "jump-end"})`;

/**
 * Springs. `spatial` (position, scale, rotation) may overshoot; `effect` (opacity, colour, blur) never does.
 * Sizes follow the moving thing: `small` controls, `panel` sheets/drawers/popovers, `screen` full-screen moves.
 */
export const spring = {
  snappy: { type: "spring", visualDuration: 0.3, bounce: 0 },
  gentle: { type: "spring", visualDuration: 0.5, bounce: 0.15 },
  playful: { type: "spring", visualDuration: 0.6, bounce: 0.3 },
  spatial: {
    small: { type: "spring", visualDuration: 0.3, bounce: 0.2 },
    panel: { type: "spring", visualDuration: 0.45, bounce: 0.12 },
    screen: { type: "spring", visualDuration: 0.6, bounce: 0.06 },
  },
  effect: {
    small: { type: "spring", visualDuration: 0.2, bounce: 0 },
    panel: { type: "spring", visualDuration: 0.3, bounce: 0 },
    screen: { type: "spring", visualDuration: 0.45, bounce: 0 },
  },
} as const;

/** Component presets: one enter and one (faster) exit per pattern. */
export const presets = {
  popover: { enter: { duration: 0.2, ease: ease.enter }, exit: { duration: 0.12, ease: ease.exit }, spring: spring.spatial.small },
  tooltip: { enter: { duration: 0.15, ease: ease.enter }, exit: { duration: 0.1, ease: ease.exit }, spring: spring.effect.small },
  toast: { enter: { duration: 0.35, ease: ease.emphasisEnter }, exit: { duration: 0.2, ease: ease.exit }, spring: spring.spatial.small },
  modal: { enter: { duration: 0.3, ease: ease.emphasisEnter }, exit: { duration: 0.18, ease: ease.emphasisExit }, spring: spring.spatial.panel },
  drawer: { enter: { duration: 0.4, ease: ease.emphasisEnter }, exit: { duration: 0.25, ease: ease.emphasisExit }, spring: spring.spatial.panel },
  page: { enter: { duration: 0.6, ease: ease.emphasis }, exit: { duration: 0.35, ease: ease.exit }, spring: spring.spatial.screen },
} as const;

export const stagger = { base: 0.04, char: 0.02, line: 0.08, maxItems: 8 } as const;
export const distance = { reveal: 14 } as const;

/** Reduced motion: 150 ms opacity fade, no movement. */
export const reduced = { duration: 0.15, ease: ease.standard } as const;

/** Scales every duration, delay and spring in a transition by `tempo` (2 = twice as fast). */
export function pace<T extends Record<string, unknown>>(t: T, tempo: number): T {
  if (tempo === 1) return t;
  const out: Record<string, unknown> = { ...t };
  for (const k of ["visualDuration", "duration", "delay", "repeatDelay"]) if (typeof out[k] === "number") out[k] = (out[k] as number) / tempo;
  return out as T;
}

/** Usage metadata for docs and tooling. */
export const tokenDocs = {
  "ease.standard": { use: "Moving between two on-screen states (toggles, tabs, resizing).", timing: "150–400 ms" },
  "ease.enter": { use: "Things arriving on screen.", timing: "150–400 ms" },
  "ease.exit": { use: "Things leaving the screen. Use a shorter duration than the entrance.", timing: "100–250 ms" },
  "ease.emphasis": { use: "Hero headlines, masked line reveals, page-level moves.", timing: "500–900 ms" },
  "feedback.confirm": { use: "Success pops, like hearts, check marks.", timing: "250–400 ms" },
  "feedback.reject": { use: "Errors; pair with a short shake.", timing: "150–300 ms" },
  "feedback.longPress": { use: "Hold-to-confirm fills.", timing: "800–2000 ms" },
  "scroll.scrub": { use: "Scroll-linked reveals and progress.", timing: "scroll-driven" },
  "spring.spatial": { use: "Position, scale, rotation. May overshoot.", timing: "small 300 / panel 450 / screen 600 ms" },
  "spring.effect": { use: "Opacity, colour, blur. Never overshoots.", timing: "small 200 / panel 300 / screen 450 ms" },
} as const;
