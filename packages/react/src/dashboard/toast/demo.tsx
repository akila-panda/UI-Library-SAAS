"use client";

import * as React from "react";
import { Toaster, toast, type ToastPosition } from "./index";

const button =
  "inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const positions: ToastPosition[] = ["top-start", "top-center", "top-end", "bottom-start", "bottom-center", "bottom-end"];

function save() {
  return new Promise<{ name: string }>((resolve, reject) =>
    setTimeout(() => (Math.random() > 0.25 ? resolve({ name: "Q4 report" }) : reject(new Error("Network error"))), 1800),
  );
}

export default function ToastDemo() {
  const [position, setPosition] = React.useState<ToastPosition>("bottom-end");

  return (
    <div className="flex flex-col items-center gap-8 p-12">
      <Toaster position={position} />

      <div className="flex flex-wrap items-center justify-center gap-3">
        <button className={button} onClick={() => toast.success("Changes saved", { description: "Your dashboard is up to date." })}>
          Success
        </button>
        <button className={button} onClick={() => toast.error("Upload failed", { description: "The file is larger than 10 MB." })}>
          Error
        </button>
        <button
          className={button}
          onClick={() =>
            toast.promise(save(), {
              loading: "Saving report…",
              success: (r) => `${r.name} saved`,
              error: (e: Error) => e.message,
            })
          }
        >
          Promise
        </button>
        <button
          className={button}
          onClick={() =>
            toast("Project archived", {
              action: { label: "Undo", onClick: () => toast.success("Project restored") },
              duration: 8000,
            })
          }
        >
          With action
        </button>
      </div>

      <label className="flex items-center gap-2 text-sm text-muted-foreground">
        Position
        <select
          value={position}
          onChange={(e) => setPosition(e.target.value as ToastPosition)}
          className="h-9 rounded-lg border border-border bg-card px-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {positions.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
