"use client";

import * as React from "react";
import { ProductTour, type TourStep } from "./index";

const steps: TourStep[] = [
  { id: "welcome", title: "Welcome to Acme", content: "Take a 30-second tour of the three things you'll use most." },
  { id: "search", target: "[data-tour=search]", title: "Search everything", content: "Press / anywhere to jump to a project, person or setting.", side: "bottom" },
  { id: "new", target: "[data-tour=new]", title: "Create in one click", content: "Start a project, invite a teammate or upload a file.", side: "bottom" },
  { id: "stats", target: "[data-tour=stats]", title: "Your numbers at a glance", content: "Revenue, users and conversion update live. Click a card to drill in.", side: "top" },
];

export default function ProductTourDemo() {
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState(0);
  return (
    <div className="mx-auto max-w-3xl p-6">
      <div className="flex items-center justify-between gap-3 rounded-[var(--radius)] border border-border bg-card p-3">
        <input data-tour="search" aria-label="Search" placeholder="Search…" className="h-9 w-56 rounded-lg border border-border bg-background px-3 text-sm" />
        <button data-tour="new" className="h-9 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">New project</button>
      </div>
      <div data-tour="stats" className="mt-4 grid grid-cols-3 gap-3">
        {["Revenue", "Users", "Conversion"].map((l) => (
          <div key={l} className="rounded-[var(--radius)] border border-border bg-card p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="mt-1 text-xl font-semibold">—</p></div>
        ))}
      </div>
      <button onClick={() => { setStep(0); setOpen(true); }} className="mt-6 h-10 rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted">Start tour</button>
      <ProductTour steps={steps} open={open} onOpenChange={setOpen} step={step} onStepChange={setStep}
        onComplete={() => console.log("tour done")} onSkip={(s) => console.log("skipped at", s)} />
    </div>
  );
}
