"use client";

import * as React from "react";
import { Progress } from "./index";

export default function ProgressDemo() {
  const [value, setValue] = React.useState(64);
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-10 p-8">
      <div className="flex flex-col gap-6">
        <Progress label="Uploading assets" value={value} showLabel />
        <Progress label="Storage used" value={82} showLabel color="var(--chart-4)" />
        <Progress label="Syncing workspace" indeterminate aria-label="Syncing workspace" />
      </div>

      <div className="flex items-center justify-around gap-6">
        <Progress variant="circle" value={value} showLabel aria-label="Upload progress" />
        <Progress variant="circle" value={38} showLabel color="var(--chart-2)" aria-label="Quota used" />
        <Progress variant="circle" indeterminate aria-label="Loading" />
      </div>

      <Progress variant="steps" label="Onboarding" value={3} max={5} showLabel />

      <div className="flex items-center gap-2">
        <button
          type="button"
          className="h-8 rounded-lg border border-border bg-card px-3 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
          onClick={() => setValue((v) => (v >= 100 ? 0 : Math.min(v + 18, 100)))}
        >
          Advance
        </button>
      </div>
    </div>
  );
}
