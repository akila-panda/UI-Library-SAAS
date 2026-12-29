"use client";

import { Onboarding } from "./index";

export default function OnboardingDemo() {
  return (
    <div className="p-4 sm:p-8">
      <Onboarding
        logo={<><span className="grid size-7 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">A</span>Acme</>}
        slugPrefix="acme.app/"
        onComplete={async (data) => {
          await new Promise((r) => setTimeout(r, 800));
          console.log("onboarding", data);
        }}
        onDone={() => console.log("go to dashboard")}
      />
    </div>
  );
}
