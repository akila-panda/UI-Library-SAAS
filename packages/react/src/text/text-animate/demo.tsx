"use client";

import * as React from "react";
import { TextAnimate } from "./index";
import type { TextAnimatePreset } from "./index";

const PRESETS: TextAnimatePreset[] = ["blur-up", "fade", "blur", "slide-up", "slide-down", "scale", "roll", "wave", "pop"];

export default function TextAnimateDemo() {
  const [preset, setPreset] = React.useState<TextAnimatePreset>("blur-up");
  const [by, setBy] = React.useState<"char" | "word" | "line">("word");
  const [run, setRun] = React.useState(0);
  return (
    <div className="flex w-full flex-col items-center gap-6 p-10">
      <div className="flex min-h-28 items-center">
        <TextAnimate key={`${preset}-${by}-${run}`} preset={preset} by={by} trigger="mount" as="h3" className="max-w-xl text-center text-3xl font-semibold tracking-tight">
          {by === "line" ? "Ship interfaces\nthat feel alive\nfrom the first frame" : "Ship interfaces that feel alive from the first frame"}
        </TextAnimate>
      </div>
      <div className="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label="Preset">
        {PRESETS.map((p) => (
          <button key={p} type="button" role="radio" aria-checked={preset === p} onClick={() => setPreset(p)} className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
            {p}
          </button>
        ))}
      </div>
      <div className="flex gap-1" role="radiogroup" aria-label="Split by">
        {(["char", "word", "line"] as const).map((b) => (
          <button key={b} type="button" role="radio" aria-checked={by === b} onClick={() => setBy(b)} className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
            by {b}
          </button>
        ))}
        <button type="button" onClick={() => setRun((n) => n + 1)} className="ml-2 h-7 rounded-md border border-border px-2.5 text-xs font-medium">
          Replay
        </button>
      </div>
    </div>
  );
}
