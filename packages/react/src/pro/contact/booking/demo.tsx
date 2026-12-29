"use client";

import { Booking } from "./index";

export default function BookingDemo() {
  return (
    <div className="p-4 sm:p-8">
      <Booking
        host={{ name: "Maya Khan", role: "Solutions" }}
        title="Product walkthrough"
        description="A 30-minute tour of the platform, tailored to your team."
        duration={30}
        onBook={async (b) => {
          await new Promise((r) => setTimeout(r, 700));
          if (b.email.endsWith("@example.com")) return "Please use a work email address.";
        }}
      />
    </div>
  );
}
