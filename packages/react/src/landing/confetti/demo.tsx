"use client";

import * as React from "react";
import { Confetti, ConfettiButton, confetti, type ConfettiHandle } from "./index";

export default function ConfettiDemo() {
  const ref = React.useRef<ConfettiHandle>(null);
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-12">
      <ConfettiButton>Celebrate</ConfettiButton>
      <ConfettiButton shapes={["circle", "star"]} particleCount={160} spread={100}>
        Stars and dots
      </ConfettiButton>
      <ConfettiButton shapes="emoji" emoji="🚀" particleCount={40}>
        Emoji
      </ConfettiButton>
      <Confetti ref={ref} origin={{ x: 0.5, y: 0.9 }} spread={120}>
        <button
          type="button"
          onClick={() => ref.current?.fire()}
          className="h-10 rounded-lg border border-border px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          From the bottom
        </button>
      </Confetti>
      <button
        type="button"
        onClick={() => confetti({ origin: { x: 0.5, y: 0.5 } })}
        className="h-10 rounded-lg border border-border px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        confetti()
      </button>
    </div>
  );
}
