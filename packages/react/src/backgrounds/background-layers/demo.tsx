"use client";

import { Background } from "@/components/ui/background";
import { AIGlow, CursorSpotlight, FluidGradient, FlickeringGrid, GridPattern, GuideLines, HalftoneWave, LightBeams, MeshGradient, Meteors, Noise, Particles, Rays, RetroGrid, Ripple, Starfield } from "./index";

const LAYERS: [string, React.ReactNode, boolean?][] = [
  ["Grid · lines", <GridPattern key="a" drift />],
  ["Grid · dots", <GridPattern key="b" variant="dots" cell={18} opacity={0.3} />],
  ["Flickering grid", <FlickeringGrid key="c" />],
  ["Retro grid", <RetroGrid key="d" />],
  ["Meteors", <Meteors key="e" />],
  ["Particles (pointer)", <Particles key="f" />, true],
  ["Starfield", <Starfield key="g" />],
  ["Noise", <><MeshGradient key="h1" /><Noise key="h" opacity={0.25} animated /></>],
  ["Mesh gradient", <MeshGradient key="i" />],
  ["Cursor spotlight", <><GridPattern key="j1" variant="dots" cell={18} opacity={0.25} /><CursorSpotlight key="j" /></>, true],
  ["Light beams", <LightBeams key="k" />],
  ["Rays", <Rays key="l" />],
  ["Ripple", <Ripple key="m" />],
  ["Guide lines", <GuideLines key="n" />],
  ["Halftone wave (pointer)", <HalftoneWave key="o" />, true],
  ["Fluid gradient (WebGL)", <FluidGradient key="p" />],
  ["AI glow", <AIGlow key="q" />],
];

export default function BackgroundLayersDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {LAYERS.map(([label, layer, interactive]) => (
        <Background key={label} interactive={interactive} fade={label === "AI glow" || label.startsWith("Fluid") ? "none" : "radial"} layers={layer} className="flex h-44 items-end rounded-xl border border-border/60 p-3">
          <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
        </Background>
      ))}
    </div>
  );
}
