"use client";

import * as React from "react";
import { UsageBillingMeter, type UsageMeterItem, type UsagePlan } from "./index";

/** Fictional example data: not a real product or price list. */
const plan: UsagePlan = { name: "Pro", price: 49, interval: "month", currency: "USD", periodStart: "2026-12-01", renewsAt: "2026-12-31" };

const initial: UsageMeterItem[] = [
  { id: "requests", label: "API requests", description: "Counted across all keys", used: 41200, included: 50000, unit: "requests", overageRate: 0.4, overagePer: 1000 },
  { id: "storage", label: "Storage", used: 37, included: 100, unit: "GB", overageRate: 0.25 },
  { id: "seats", label: "Team seats", used: 12, included: 10, unit: "seats", overageRate: 8 },
  { id: "projects", label: "Projects", description: "Upgrade to add more", used: 5, included: 5, unit: "projects" },
  { id: "webhooks", label: "Webhook deliveries", used: 18400, included: null, unit: "deliveries" },
];

export default function UsageBillingMeterDemo() {
  const [meters, setMeters] = React.useState(initial);
  const addMore = (id: string) =>
    setMeters((ms) => ms.map((m) => (m.id === id && m.included !== null ? { ...m, included: m.included + (id === "requests" ? 25000 : id === "seats" ? 10 : 1) } : m)));
  return <UsageBillingMeter plan={plan} meters={meters} now="2026-12-17" onUpgrade={() => {}} onManage={() => {}} onAddMore={addMore} />;
}
