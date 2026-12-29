"use client";

import * as React from "react";
import { WaitlistCountdown } from "./index";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Fixed offsets from mount so the demo always has time left and the launch state can be seen. */
export default function WaitlistCountdownDemo() {
  const [soon] = React.useState(() => Date.now() + 1000 * 60 * 60 * 24 * 12 + 1000 * 60 * 60 * 3 + 1000 * 42);
  const [imminent] = React.useState(() => Date.now() + 8000);
  return (
    <div className="flex flex-col divide-y divide-border">
      <WaitlistCountdown
        launchAt={soon}
        eyebrow="Launching soon"
        title="Be first in line"
        description="Join the waitlist and get early access the moment we open the doors."
        joined={2481}
        onSubmit={async (email) => {
          await sleep(800);
          if (email.endsWith("@example.com")) throw new Error("Please use a real email address.");
          return { position: 2482 };
        }}
      />
      <WaitlistCountdown
        launchAt={imminent}
        eyebrow="Wait for it"
        title="Launching in seconds"
        description="This one reaches zero a few seconds after it loads."
        launchedContent={
          <div className="flex flex-col items-center gap-3">
            <p className="text-2xl font-semibold tracking-tight">We're live</p>
            <a href="#" className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Get started
            </a>
          </div>
        }
      />
    </div>
  );
}
