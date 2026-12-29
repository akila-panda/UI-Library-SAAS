"use client";

import * as React from "react";
import { AnimatedBeam, IntegrationsHub } from "./index";

function Dot({ ref, label }: { ref: React.Ref<HTMLDivElement>; label: string }) {
  return (
    <div ref={ref} className="z-10 flex size-12 items-center justify-center rounded-full border border-border bg-card text-sm font-medium text-foreground shadow-sm">
      {label}
    </div>
  );
}

export default function AnimatedBeamDemo() {
  const container = React.useRef<HTMLDivElement>(null);
  const a = React.useRef<HTMLDivElement>(null);
  const b = React.useRef<HTMLDivElement>(null);
  return (
    <div className="flex flex-col items-center gap-10 p-8">
      <IntegrationsHub />
      <div ref={container} className="relative flex w-full max-w-sm items-center justify-between px-4 py-6">
        <Dot ref={a} label="A" />
        <Dot ref={b} label="B" />
        <AnimatedBeam containerRef={container} fromRef={a} toRef={b} curvature={-40} dotted gradientStart="var(--chart-3)" gradientStop="var(--chart-2)" />
      </div>
    </div>
  );
}
