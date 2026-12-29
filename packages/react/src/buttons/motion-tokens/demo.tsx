"use client";

import * as React from "react";
import { motion } from "motion/react";
import { ease, feedback, pace, spring } from "@/lib/motion";
import { AnimatedButton, MotionProvider, useTempo } from "@/components/ui/animated-button";

const CURVES = [
  ["ease-standard", ease.standard],
  ["ease-enter", ease.enter],
  ["ease-exit", ease.exit],
  ["ease-emphasis", ease.emphasis],
  ["ease-confirm", feedback.confirm],
  ["ease-reject", feedback.reject],
  ["ease-long-press", feedback.longPress],
] as const;

const SPRINGS = [
  ["spring.snappy", spring.snappy],
  ["spring.gentle", spring.gentle],
  ["spring.playful", spring.playful],
  ["spatial.small", spring.spatial.small],
  ["spatial.panel", spring.spatial.panel],
  ["effect.panel", spring.effect.panel],
] as const;

function Track({ label, on, transition }: { label: string; on: boolean; transition: object }) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-32 shrink-0 text-left font-mono text-[11px] text-muted-foreground">{label}</span>
      <div className="relative h-6 flex-1 rounded-full bg-muted">
        <motion.div className="absolute top-1 left-1 size-4 rounded-full bg-primary" animate={{ left: on ? "calc(100% - 20px)" : "4px" }} transition={transition} />
      </div>
    </div>
  );
}

function Lanes({ on }: { on: boolean }) {
  const tempo = useTempo();
  return (
    <div className="grid w-full gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium">Easings (700 ms)</span>
        {CURVES.map(([n, e]) => (
          <Track key={n} label={n} on={on} transition={pace({ duration: 0.7, ease: e }, tempo)} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium">Springs</span>
        {SPRINGS.map(([n, s]) => (
          <Track key={n} label={n} on={on} transition={pace({ ...s }, tempo)} />
        ))}
        <span className="mt-2 text-xs font-medium">CSS (--duration-slow, --ease-spring-playful)</span>
        <div className="relative h-6 rounded-full bg-muted">
          <div
            className="absolute top-1 size-4 rounded-full bg-foreground"
            style={{ left: on ? "calc(100% - 20px)" : "4px", transition: "left var(--duration-spring-playful) var(--ease-spring-playful)" }}
          />
        </div>
      </div>
    </div>
  );
}

export default function MotionTokensDemo() {
  const [on, setOn] = React.useState(false);
  const [tempo, setTempo] = React.useState(1);
  return (
    <div className="flex w-full flex-col items-center gap-6 p-6">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <AnimatedButton variant="primary" onClick={() => setOn((v) => !v)}>
          Play
        </AnimatedButton>
        <label className="flex items-center gap-2 text-sm">
          Tempo
          <input type="range" min={0.25} max={3} step={0.25} value={tempo} onChange={(e) => setTempo(Number(e.target.value))} aria-valuetext={`${tempo}x`} />
          <span className="w-10 font-mono text-xs tabular-nums">{tempo}x</span>
        </label>
      </div>
      <MotionProvider tempo={tempo}>
        <Lanes on={on} />
      </MotionProvider>
    </div>
  );
}
