"use client";

import * as React from "react";
import { BorderBeam, BorderTrace, type BorderBeamProps, type TraceVariant } from "./index";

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

function BeamSection() {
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

const TRACES: [TraceVariant, string, string?][] = [
  ["comet", "Comet"],
  ["halo", "Halo (glow without blur)"],
  ["follow", "Follow (move the pointer)"],
  ["edge", "Edge (underline)"],
  ["ink", "Ink stroke (JP)", "rounded-none"],
  ["kumihimo", "Kumihimo threads (JP)"],
  ["red-thread", "Red thread (JP)"],
  ["kintsugi", "Kintsugi (JP)"],
];

function ProgressDemo() {
  const [p, setP] = React.useState<number | undefined>(undefined);
  React.useEffect(() => {
    if (p === undefined || p >= 1) return;
    const t = setTimeout(() => setP((v) => Math.min(1, (v ?? 0) + 0.1)), 300);
    return () => clearTimeout(t);
  }, [p]);
  return (
    <div className="relative flex h-32 flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card">
      <BorderTrace variant="progress" progress={p} width={2} />
      <span className="text-sm">{p === undefined ? "Waiting…" : p >= 1 ? "Uploaded" : `Uploading ${Math.round(p * 100)}%`}</span>
      <button type="button" className="relative text-xs underline" onClick={() => setP(0)}>
        Start upload
      </button>
    </div>
  );
}

export default function BorderBeamDemo() {
  const [key, setKey] = React.useState(0);
  return (
    <div className="flex flex-col gap-10">
      <BeamSection />
      <section className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">BorderTrace (SVG)</h3>
          <button type="button" className="text-xs underline" onClick={() => setKey((k) => k + 1)}>
            Replay one-shot draws
          </button>
        </div>
        <div key={key} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TRACES.map(([v, label, shape]) => (
            <div key={v} tabIndex={0} className={`relative flex h-32 items-end rounded-2xl border border-border/50 bg-card p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring ${shape ?? ""}`}>
              <BorderTrace variant={v} width={v === "edge" ? 2 : 1.5} />
              <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
            </div>
          ))}
          <ProgressDemo />
          <div className="relative flex h-32 items-center justify-center rounded-full border border-border/50 bg-card">
            <BorderTrace count={2} colors={["var(--chart-1)", "var(--primary)"]} />
            <span className="font-mono text-[11px] text-muted-foreground uppercase">Pill · twin</span>
          </div>
          <div className="relative mx-auto grid size-32 place-items-center rounded-full border border-border/50 bg-card">
            <BorderTrace variant="halo" />
            <span className="font-mono text-[11px] text-muted-foreground uppercase">Circle</span>
          </div>
          <div className="relative flex h-32 items-center justify-center rounded-2xl border border-border/50 bg-card">
            <BorderTrace trigger="hover" />
            <span className="font-mono text-[11px] text-muted-foreground uppercase">Hover only</span>
          </div>
        </div>
      </section>
    </div>
  );
}
