"use client";

import { ArrowButton, ChevronButton, CopyIconButton, ExpandIconButton, MenuButton, PlayPauseButton, SpinIconButton, ThemeToggleButton } from "./index";

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-4 rounded-xl border border-border/60 p-5">
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

export default function IconButtonsDemo() {
  return (
    <div className="grid w-full grid-cols-2 gap-3 p-6 lg:grid-cols-4">
      <Cell label="Arrow">
        <ArrowButton>Get started</ArrowButton>
      </Cell>
      <Cell label="External">
        <ArrowButton variant="outline" direction="up-right">Visit site</ArrowButton>
      </Cell>
      <Cell label="Expand on hover">
        <ExpandIconButton
          label="New project"
          icon={
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
          }
        />
      </Cell>
      <Cell label="Spin">
        <SpinIconButton icon="settings">Settings</SpinIconButton>
      </Cell>
      <Cell label="Menu">
        <MenuButton />
      </Cell>
      <Cell label="Theme">
        <ThemeToggleButton />
      </Cell>
      <Cell label="Play / pause">
        <PlayPauseButton />
      </Cell>
      <Cell label="Copy">
        <CopyIconButton value="npm i animated-button" />
      </Cell>
      <Cell label="Disclosure">
        <ChevronButton />
      </Cell>
    </div>
  );
}
