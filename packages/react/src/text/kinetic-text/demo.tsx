"use client";

import * as React from "react";
import {
  DistortText,
  EchoText,
  FitText,
  FooterWordmark,
  Odometer,
  PathText,
  PixelRevealText,
  RepelText,
  Scroll3DText,
  SlicedText,
  SplitFlap,
  StrokeDrawText,
  TrackingReveal,
  VariableWeightText,
} from "./index";

function Cell({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`flex min-h-32 flex-col items-center justify-center gap-4 overflow-hidden rounded-xl border border-border/60 p-6 text-center ${wide ? "sm:col-span-2" : ""}`}>
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

const BOARD = ["NOW BOARDING", "DELAYED", "ON TIME"];

export default function KineticTextDemo() {
  const [b, setB] = React.useState(0);
  const [stat, setStat] = React.useState(12840);
  return (
    <div className="grid w-full grid-cols-1 gap-3 p-6 sm:grid-cols-2">
      <Cell label="Variable weight (hover)">
        <VariableWeightText className="text-5xl tracking-tight">Weighted</VariableWeightText>
      </Cell>
      <Cell label="Variable weight (wave)">
        <VariableWeightText mode="wave" className="text-5xl tracking-tight">
          Breathe
        </VariableWeightText>
      </Cell>
      <Cell label="Odometer">
        <Odometer value={stat} format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} className="text-5xl font-semibold" />
        <button type="button" className="text-xs underline" onClick={() => setStat((s) => s + 1379)}>
          Add revenue
        </button>
      </Cell>
      <Cell label="Split-flap">
        <SplitFlap className="text-lg">{BOARD[b % BOARD.length]}</SplitFlap>
        <button type="button" className="text-xs underline" onClick={() => setB((n) => n + 1)}>
          Next status
        </button>
      </Cell>
      <Cell label="Tracking reveal">
        <TrackingReveal className="text-4xl font-semibold">Precision</TrackingReveal>
      </Cell>
      <Cell label="Sliced (hover)">
        <SlicedText className="text-5xl font-black tracking-tight">SLICED</SlicedText>
      </Cell>
      <Cell label="Repel (move the pointer)">
        <RepelText className="text-5xl font-bold tracking-tight">Push me</RepelText>
      </Cell>
      <Cell label="Stroke draw">
        <StrokeDrawText className="w-64">Signature</StrokeDrawText>
      </Cell>
      <Cell label="Distort reveal">
        <DistortText className="text-4xl font-semibold italic">Liquid type</DistortText>
      </Cell>
      <Cell label="Pixel reveal">
        <PixelRevealText className="text-4xl font-bold tracking-tight">RESOLVE</PixelRevealText>
      </Cell>
      <Cell label="Echo (scroll)">
        <EchoText className="text-5xl font-black tracking-tight">ECHO</EchoText>
      </Cell>
      <Cell label="Fit to width + stretch (scroll)" wide>
        <FitText stretch className="font-black tracking-[-0.04em]">
          FULL BLEED
        </FitText>
      </Cell>
      <Cell label="3D scroll lines" wide>
        <Scroll3DText className="text-3xl font-semibold tracking-tight">{"We design\nwe animate\nwe ship\nwe repeat"}</Scroll3DText>
      </Cell>
      <Cell label="Text on a path (scroll)" wide>
        <PathText>Motion that follows the curve of your page •</PathText>
      </Cell>
      <Cell label="Footer wordmark (scroll)" wide>
        <FooterWordmark className="w-full">ACME</FooterWordmark>
      </Cell>
    </div>
  );
}
