"use client";

import * as React from "react";
import { CommandPalette, type Command } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function CommandPaletteDemo() {
  const [last, setLast] = React.useState<string>("Nothing yet");
  const run = (name: string) => () => setLast(name);
  const commands: Command[] = [
    { id: "new-doc", group: "Create", label: "New document", keywords: ["add", "write"], shortcut: ["N"], icon: icon("M14 3H6v18h12V7l-4-4Zm0 0v4h4"), onSelect: run("New document") },
    { id: "new-project", group: "Create", label: "New project", keywords: ["add"], icon: icon("M3 7h6l2 2h10v10H3V7Z"), onSelect: run("New project") },
    { id: "invite", group: "Create", label: "Invite teammates", description: "Send an invite by email", keywords: ["people", "share"], icon: icon("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"), onSelect: run("Invite teammates") },
    { id: "go-home", group: "Go to", label: "Go to dashboard", shortcut: ["G", "D"], icon: icon("M3 12 12 4l9 8M5 10v10h14V10"), onSelect: run("Go to dashboard") },
    { id: "go-settings", group: "Go to", label: "Go to settings", shortcut: ["G", "S"], keywords: ["preferences"], icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7-3 2-1-2-4-2 1a7 7 0 0 0-2-1l-.5-2h-5L9 7a7 7 0 0 0-2 1L5 7l-2 4 2 1a7 7 0 0 0 0 2l-2 1 2 4 2-1a7 7 0 0 0 2 1l.5 2h5l.5-2a7 7 0 0 0 2-1l2 1 2-4-2-1a7 7 0 0 0 0-2Z"), onSelect: run("Go to settings") },
    { id: "go-billing", group: "Go to", label: "Go to billing", keywords: ["invoice", "payment"], icon: icon("M3 6h18v12H3V6Zm0 4h18"), onSelect: run("Go to billing") },
    { id: "theme", group: "Preferences", label: "Toggle dark mode", keywords: ["theme", "appearance"], shortcut: ["⇧", "D"], icon: icon("M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"), onSelect: run("Toggle dark mode") },
    { id: "export", group: "Preferences", label: "Export data", description: "Unavailable on the free plan", disabled: true, icon: icon("M12 3v12m0 0 4-4m-4 4-4-4M5 21h14") },
  ];
  return (
    <div className="flex flex-col items-center gap-4 p-8">
      <CommandPalette
        commands={commands}
        trigger={
          <>
            <span>Search commands…</span>
            <kbd className="rounded border border-border px-1.5 font-sans text-xs">Ctrl K</kbd>
          </>
        }
      />
      <p role="status" className="text-sm text-muted-foreground">
        Last command: <strong className="font-medium text-foreground">{last}</strong>
      </p>
    </div>
  );
}
