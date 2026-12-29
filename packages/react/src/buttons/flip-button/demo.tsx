"use client";

import { FlipButton, FlipButtonBack, FlipButtonFront } from "./index";

export default function FlipButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-4 p-12">
      <FlipButton variant="primary">
        <FlipButtonFront>Subscribe</FlipButtonFront>
        <FlipButtonBack>It's free</FlipButtonBack>
      </FlipButton>
      <FlipButton from="bottom" variant="outline">
        <FlipButtonFront>Pricing</FlipButtonFront>
        <FlipButtonBack>From $99</FlipButtonBack>
      </FlipButton>
      <FlipButton from="left" variant="gradient" shape="pill">
        <FlipButtonFront>Get started</FlipButtonFront>
        <FlipButtonBack>No card needed →</FlipButtonBack>
      </FlipButton>
      <FlipButton from="right" variant="glass">
        <FlipButtonFront>Contact</FlipButtonFront>
        <FlipButtonBack>hello@acme.dev</FlipButtonBack>
      </FlipButton>
    </div>
  );
}
