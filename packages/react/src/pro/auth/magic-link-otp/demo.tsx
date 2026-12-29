"use client";

import { MagicLinkOtp } from "./index";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const brand = <span className="text-lg font-semibold tracking-tight">ui-library</span>;

const terms = (
  <>
    By continuing you agree to our <a className="underline underline-offset-4" href="#">Terms</a> and{" "}
    <a className="underline underline-offset-4" href="#">Privacy Policy</a>.
  </>
);

/** Demo codes: 123456 succeeds, anything else is rejected. */
export default function MagicLinkOtpDemo() {
  return (
    <div className="flex flex-col divide-y divide-border">
      <MagicLinkOtp
        brand={brand}
        terms={terms}
        onSendCode={() => sleep(700)}
        onVerify={async (code) => {
          await sleep(700);
          if (code !== "123456") throw new Error("That code isn't right. Try 123456.");
        }}
      />
      <MagicLinkOtp mode="link" brand={brand} terms={terms} onSendCode={() => sleep(700)} />
    </div>
  );
}
