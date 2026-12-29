"use client";

import {
  CircularText,
  FancyLink,
  GlitchText,
  HoverWaveText,
  LineReveal,
  MediaText,
  OutlineFillText,
  ProximityText,
  RollingText,
  ScrollRevealText,
  SpotlightText,
  TextHighlight,
  TextScramble,
  TextShimmer,
  Typewriter,
  VelocityMarquee,
} from "./index";

function Cell({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`flex min-h-32 flex-col items-center justify-center gap-4 rounded-xl border border-border/60 p-6 text-center ${wide ? "sm:col-span-2" : ""}`}>
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

export default function TextEffectsDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 p-6 sm:grid-cols-2">
      <Cell label="Typewriter">
        <span className="text-2xl font-semibold">
          Built for <Typewriter words={["landing pages", "dashboards", "fintech apps"]} className="text-primary" />
        </span>
      </Cell>
      <Cell label="Scramble (hover)">
        <TextScramble trigger="hover" className="text-xl">
          DECRYPT_THE_FUTURE
        </TextScramble>
      </Cell>
      <Cell label="Shimmer">
        <TextShimmer className="text-xl font-medium">Thinking…</TextShimmer>
      </Cell>
      <Cell label="Highlight">
        <p className="max-w-xs text-lg">
          Motion that is <TextHighlight>precise</TextHighlight>, <TextHighlight variant="underline" delay={0.3}>calm</TextHighlight> and <TextHighlight variant="box" delay={0.6}>fast</TextHighlight>.
        </p>
      </Cell>
      <Cell label="Line reveal" wide>
        <LineReveal className="text-4xl font-semibold tracking-tight">{"Design that moves\nwith intention"}</LineReveal>
      </Cell>
      <Cell label="Rolling text (hover)">
        <div className="flex gap-6 text-lg font-medium">
          <RollingText>Work</RollingText>
          <RollingText>About</RollingText>
          <RollingText hoverText="Say hi">Contact</RollingText>
        </div>
      </Cell>
      <Cell label="Hover wave">
        <HoverWaveText className="text-2xl font-semibold" color="var(--primary)">
          Hover me
        </HoverWaveText>
      </Cell>
      <Cell label="Velocity marquee (scroll)" wide>
        <VelocityMarquee className="w-full text-5xl font-bold tracking-tight">
          Build • Animate • Ship • Repeat •
        </VelocityMarquee>
      </Cell>
      <Cell label="Glitch (hover)">
        <GlitchText className="text-3xl font-black tracking-tight">SYSTEM</GlitchText>
      </Cell>
      <Cell label="Circular badge">
        <CircularText center={<span className="text-xl">↓</span>}>scroll to explore • scroll to explore • </CircularText>
      </Cell>
      <Cell label="Proximity (move the pointer)">
        <ProximityText className="text-4xl font-bold tracking-tight">MAGNIFY</ProximityText>
      </Cell>
      <Cell label="Outline fill (hover)">
        <OutlineFillText className="text-5xl font-black tracking-tight">OUTLINE</OutlineFillText>
      </Cell>
      <Cell label="Spotlight (move the pointer)">
        <SpotlightText className="text-4xl font-bold tracking-tight">Find the light</SpotlightText>
      </Cell>
      <Cell label="Fancy links">
        <div className="flex flex-wrap justify-center gap-5 text-sm font-medium">
          <FancyLink href="#slide">Slide</FancyLink>
          <FancyLink href="#grow" variant="grow-center">Grow</FancyLink>
          <FancyLink href="#swap" variant="swap">Swap</FancyLink>
          <FancyLink href="#hl" variant="highlight">Highlight</FancyLink>
        </div>
      </Cell>
      <Cell label="Media text" wide>
        <MediaText className="text-6xl font-black tracking-tighter">GRADIENT</MediaText>
      </Cell>
      <Cell label="Scroll reveal" wide>
        <ScrollRevealText className="max-w-lg text-xl font-medium">
          Every word lights up as you scroll, so long statements read like a story instead of a wall of text.
        </ScrollRevealText>
      </Cell>
    </div>
  );
}
