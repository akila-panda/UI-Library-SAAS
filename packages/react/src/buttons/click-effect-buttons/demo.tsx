"use client";

import * as React from "react";
import { ClickEffect, ClickEffectButton, ParticleBurst } from "./index";
import { AnimatedButton } from "@/components/ui/animated-button";
import type { ClickEffect as ClickEffectKind } from "./index";

const ITEMS: { effect: ClickEffectKind; label: string; variant: "solid" | "primary" | "outline" | "glass" | "gradient" | "glow" | "neon" | "soft" }[] = [
  { effect: "ripple", label: "Ripple", variant: "glass" },
  { effect: "ring", label: "Ring", variant: "outline" },
  { effect: "crosshair", label: "Crosshair", variant: "outline" },
  { effect: "shockwave", label: "Shockwave", variant: "glow" },
  { effect: "burst", label: "Burst", variant: "primary" },
  { effect: "sparkles", label: "Sparkles", variant: "gradient" },
  { effect: "confetti", label: "Confetti", variant: "solid" },
  { effect: "float", label: "+1", variant: "neon" },
  { effect: "jelly", label: "Jelly", variant: "soft" },
];

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-4 rounded-xl border border-border/60 p-5">
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

function SideBurst({ side }: { side: "top" | "bottom" | "left" | "right" }) {
  const [n, setN] = React.useState(0);
  return (
    <span className="relative inline-block text-primary">
      <AnimatedButton variant="outline" size="sm" onClick={() => setN((v) => v + 1)}>
        {side}
      </AnimatedButton>
      <ParticleBurst trigger={n} side={side} spread={120} count={7} />
    </span>
  );
}

export default function ClickEffectButtonsDemo() {
  return (
    <div className="flex w-full flex-col gap-3 p-6">
      <ClickEffect variant="crosshair" color="var(--primary)" className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground select-none">
        Click anywhere in this area (ClickEffect, scoped)
      </ClickEffect>
      <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-border/60 p-5">
        <span className="w-full text-center font-mono text-[11px] tracking-wider text-muted-foreground uppercase">ParticleBurst sides</span>
        <SideBurst side="top" />
        <SideBurst side="right" />
        <SideBurst side="bottom" />
        <SideBurst side="left" />
      </div>
    <div className="grid w-full grid-cols-2 gap-3 lg:grid-cols-3">
      {ITEMS.map((i) => (
        <Cell key={i.effect} label={i.effect}>
          <ClickEffectButton effect={i.effect} variant={i.variant}>
            {i.label}
          </ClickEffectButton>
        </Cell>
      ))}
    </div>
    </div>
  );
}
