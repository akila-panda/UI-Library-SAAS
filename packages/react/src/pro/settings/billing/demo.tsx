"use client";

import * as React from "react";
import { SettingsBilling, type Invoice } from "./index";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const invoices: Invoice[] = [
  { id: "inv-1", date: "1 Dec 2026", description: "Pro plan, monthly", amount: "$29.00", status: "paid", href: "#inv-1" },
  { id: "inv-2", date: "1 Nov 2026", description: "Pro plan, monthly", amount: "$29.00", status: "paid", href: "#inv-2" },
  { id: "inv-3", date: "1 Oct 2026", description: "Pro plan, monthly + 2 extra seats", amount: "$49.00", status: "refunded", href: "#inv-3" },
  { id: "inv-4", date: "1 Sep 2026", description: "Pro plan, monthly", amount: "$29.00", status: "failed" },
];

export default function SettingsBillingDemo() {
  const [status, setStatus] = React.useState<"active" | "canceled">("active");
  return (
    <div className="p-4 sm:p-8">
      <SettingsBilling
        plan={{
          name: "Pro",
          price: "$29",
          interval: "month",
          description: "Unlimited projects and priority support.",
          renews: status === "active" ? "Renews on 1 Jan 2027" : "Ends on 1 Jan 2027",
          status,
        }}
        usage={[
          { id: "seats", label: "Seats", used: 4, limit: 5 },
          { id: "storage", label: "Storage", used: 47.5, limit: 50, format: (n) => `${n} GB` },
          { id: "requests", label: "API requests", used: 61200, limit: 100000 },
          { id: "projects", label: "Projects", used: 12, limit: 10 },
        ]}
        paymentMethod={{ brand: "Visa", last4: "4242", expires: "08/28" }}
        invoices={invoices}
        onChangePlan={() => {}}
        onUpdatePaymentMethod={() => {}}
        onCancelPlan={async () => {
          await wait(800);
          setStatus("canceled");
        }}
      />
    </div>
  );
}
