"use client";

import * as React from "react";
import { Stepper } from "./index";

const steps = [
  { title: "Account", description: "Create your login" },
  { title: "Workspace", description: "Name your team" },
  { title: "Invite", description: "Add teammates" },
  { title: "Launch", description: "Go live" },
];

export default function StepperDemo() {
  const [current, setCurrent] = React.useState(1);
  const btn = "h-8 rounded-lg border border-border bg-background px-3 text-sm font-medium hover:bg-muted disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-10 p-8">
      <Stepper steps={steps} current={current} clickable onStepChange={setCurrent} />
      <div className="flex items-center gap-2">
        <button type="button" className={btn} disabled={current === 0} onClick={() => setCurrent((c) => c - 1)}>Back</button>
        <button type="button" className={btn} disabled={current === steps.length} onClick={() => setCurrent((c) => c + 1)}>Next</button>
      </div>
      <Stepper steps={steps} current={current} orientation="vertical" className="max-w-xs" />
    </div>
  );
}
