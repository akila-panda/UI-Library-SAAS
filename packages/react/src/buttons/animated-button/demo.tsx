"use client";

import { AnimatedButton } from "./index";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const Arrow = () => (
  <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 8h10M9 4l4 4-4 4" />
  </svg>
);

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
      <div className="flex flex-wrap items-center justify-center gap-3">{children}</div>
    </div>
  );
}

export default function AnimatedButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-10 p-10">
      <Row label="Skins">
        <AnimatedButton>Solid</AnimatedButton>
        <AnimatedButton variant="primary">Primary</AnimatedButton>
        <AnimatedButton variant="outline">Outline</AnimatedButton>
        <AnimatedButton variant="ghost">Ghost</AnimatedButton>
        <AnimatedButton variant="glass">Glass</AnimatedButton>
        <AnimatedButton variant="beam">Beam</AnimatedButton>
        <AnimatedButton variant="liquid">Liquid</AnimatedButton>
      </Row>
      <Row label="Gradient & effect skins">
        <AnimatedButton variant="gradient">Gradient</AnimatedButton>
        <AnimatedButton variant="aurora">Aurora</AnimatedButton>
        <AnimatedButton variant="shimmer">Shimmer</AnimatedButton>
        <AnimatedButton variant="glow">Glow</AnimatedButton>
        <AnimatedButton variant="gradient-border">Gradient border</AnimatedButton>
        <AnimatedButton variant="neon">Neon</AnimatedButton>
      </Row>
      <Row label="Tactile skins">
        <AnimatedButton variant="raised">Raised</AnimatedButton>
        <AnimatedButton variant="soft">Soft</AnimatedButton>
        <AnimatedButton variant="metal">Metal</AnimatedButton>
        <AnimatedButton variant="link" iconEnd={<Arrow />}>Link</AnimatedButton>
      </Row>
      <Row label="Editorial skins">
        <AnimatedButton variant="editorial">Read the story</AnimatedButton>
        <AnimatedButton variant="brutal">Brutal</AnimatedButton>
        <AnimatedButton variant="retro">Retro</AnimatedButton>
      </Row>
      <Row label="Shapes">
        <AnimatedButton variant="primary" shape="pill">Pill</AnimatedButton>
        <AnimatedButton variant="primary">Rounded</AnimatedButton>
        <AnimatedButton variant="primary" shape="square">Square</AnimatedButton>
        <AnimatedButton variant="glass" shape="pill" iconEnd={<Arrow />}>Glass pill</AnimatedButton>
      </Row>
      <Row label="States">
        <AnimatedButton variant="primary" action={() => wait(1200)}>Save changes</AnimatedButton>
        <AnimatedButton variant="outline" action={() => wait(1200)} loadingLabel="Publishing…" successLabel="Published">
          Publish
        </AnimatedButton>
        <AnimatedButton variant="outline" action={() => wait(900).then(() => Promise.reject(new Error("x")))} errorLabel="Try again">
          Deploy
        </AnimatedButton>
      </Row>
    </div>
  );
}
