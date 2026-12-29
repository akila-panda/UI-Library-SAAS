"use client";

import * as React from "react";
import { Background } from "./index";
import type { BackgroundFade } from "./index";
import { GridPattern, MeshGradient, Noise, Particles } from "@/components/ui/background-layers";

const FADES: BackgroundFade[] = ["radial", "spotlight", "edges", "top", "bottom", "none"];

export default function BackgroundDemo() {
  const [fade, setFade] = React.useState<BackgroundFade>("radial");
  return (
    <div className="flex w-full flex-col gap-3 p-6">
      <Background
        interactive
        fade={fade}
        className="flex h-80 items-center justify-center rounded-xl border border-border"
        layers={
          <>
            <MeshGradient />
            <GridPattern opacity={0.1} />
            <Particles />
            <Noise />
          </>
        }
      >
        <div className="text-center">
          <h3 className="text-3xl font-semibold tracking-tight">Layered backgrounds</h3>
          <p className="mt-2 text-sm text-muted-foreground">Mesh + grid + particles + grain, one shell. Move the pointer.</p>
        </div>
      </Background>
      <div className="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label="Fade">
        {FADES.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={fade === f} onClick={() => setFade(f)} className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
            {f}
          </button>
        ))}
      </div>
    </div>
  );
}
