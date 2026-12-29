"use client";

import * as React from "react";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "./index";
import type { CardInteraction, CardSkin, CardState } from "./index";

const SKINS: CardSkin[] = ["plain", "elevated", "outline", "glass", "soft", "gradient-border", "inset", "halo", "brutal", "sketch", "editorial"];
const INTERACTIONS: CardInteraction[] = ["lift", "tilt", "spotlight", "glow", "press"];
const STATES: CardState[] = ["ready", "loading", "empty", "error"];

function Sample({ title }: { title: string }) {
  return (
    <>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardDescription>Deploys roll out to every region in under a minute.</CardDescription>
      <CardFooter>Updated 2m ago</CardFooter>
    </>
  );
}

export default function CardDemo() {
  const [state, setState] = React.useState<CardState>("ready");
  const [flash, setFlash] = React.useState(0);
  return (
    <div className="flex w-full flex-col gap-8 p-6">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SKINS.map((s) => (
          <Card key={s} skin={s}>
            <Sample title={s} />
          </Card>
        ))}
      </section>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {INTERACTIONS.map((i) => (
          <Card key={i} skin="elevated" interaction={i}>
            <Sample title={`Interaction: ${i}`} />
          </Card>
        ))}
      </section>
      <section className="flex flex-col items-center gap-3">
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="State">
          {STATES.map((s) => (
            <button key={s} type="button" role="radio" aria-checked={state === s} onClick={() => setState(s)} className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
              {s}
            </button>
          ))}
          <button type="button" onClick={() => setFlash((n) => n + 1)} className="ml-2 h-7 rounded-md border border-border px-2.5 text-xs">
            Live update
          </button>
        </div>
        <Card skin="elevated" state={state} flash={flash} className="min-h-36 w-full max-w-sm">
          <Sample title="States and live flash" />
        </Card>
      </section>
    </div>
  );
}
