"use client";

import * as React from "react";
import { BorderBeam, type BorderBeamProps } from "./index";

function Card({
  title,
  radius = "rounded-[var(--radius)]",
  focusable,
  testId,
  ...beam
}: { title: string; radius?: string; focusable?: boolean; testId?: string } & BorderBeamProps) {
  return (
    <div
      data-testid={testId}
      tabIndex={focusable ? 0 : undefined}
      className={`relative overflow-hidden border border-border bg-card p-6 text-card-foreground outline-none ${radius}`}
    >
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">Light that travels the border.</p>
      <BorderBeam {...beam} />
    </div>
  );
}

export default function BorderBeamDemo() {
  const [laps, setLaps] = React.useState(0);
  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <Card testId="bb-default" title="Default" />
      <Card testId="bb-reverse" title="Reverse, cool colours" reverse size={120} duration={6} colorFrom="var(--chart-2)" colorTo="var(--chart-3)" />
      <Card testId="bb-shine" title="Shine" variant="shine" duration={6} />
      <Card testId="bb-trail" title="Trail, two beams" variant="trail" beams={2} duration={7} />
      <Card testId="bb-hover" title="On hover or tap" trigger="hover" focusable />
      <Card testId="bb-focus" title="Ignites on focus" trigger="focus" focusable />
      <Card testId="bb-once" title={`Single run, laps: ${laps}`} once duration={1} onAnimationComplete={() => setLaps((n) => n + 1)} />
      <Card testId="bb-pill" title="Pill" radius="rounded-full" />
      <Card testId="bb-square" title="Square" radius="rounded-none" variant="trail" />
    </div>
  );
}
