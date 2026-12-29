"use client";

import { HoldDangerButton, HoldFillButton, HoldRadialButton, HoldRingButton, SlideToConfirm } from "./index";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Cell({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-28 flex-col items-center justify-center gap-4 rounded-xl border border-border/60 p-5">
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

export default function HoldButtonsDemo() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 p-6 sm:grid-cols-2 lg:grid-cols-3">
      <Cell label="Fill">
        <HoldFillButton action={() => wait(700)} successLabel="Archived">Hold to archive</HoldFillButton>
      </Cell>
      <Cell label="Radial">
        <HoldRadialButton action={() => wait(700)} successLabel="Published">Hold to publish</HoldRadialButton>
      </Cell>
      <Cell label="Danger (shake grows)">
        <HoldDangerButton holdDuration={1600} action={() => wait(700)}>Hold to delete</HoldDangerButton>
      </Cell>
      <Cell label="Ring (icon)">
        <HoldRingButton
          label="Hold to power off"
          action={() => wait(600)}
          icon={
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 3v8M6.3 7a8 8 0 1 0 11.4 0" />
            </svg>
          }
        />
      </Cell>
      <Cell label="Slide to confirm">
        <SlideToConfirm action={() => wait(800)}>Slide to pay $49</SlideToConfirm>
      </Cell>
    </div>
  );
}
