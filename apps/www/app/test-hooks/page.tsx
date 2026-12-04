import type { Metadata } from "next";
import { HooksHarness } from "./harness";

/** Test-only route used by tests/hooks.spec.ts. Not linked from the docs. */
export const metadata: Metadata = { title: "Hooks test page", robots: { index: false, follow: false } };

export default function Page() {
  return <HooksHarness />;
}
