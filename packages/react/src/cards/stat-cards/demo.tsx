"use client";

import * as React from "react";
import { BalanceCard, BreakdownCard, CompareCard, GoalRingCard, KpiCard, PayoutCard, StatGroup, ThresholdCard } from "./index";

const wave = (n: number, base: number, amp: number, seed: number) => Array.from({ length: n }, (_, i) => Math.round(base + Math.sin(i / 2.3 + seed) * amp + i * (amp / n) * 2));

export default function StatCardsDemo() {
  const [latency, setLatency] = React.useState(180);
  const [from] = React.useState(() => new Date(Date.UTC(2026, 0, 1, 0, 0, 0)));
  const [at] = React.useState(() => new Date(Date.UTC(2026, 0, 1, 6, 0, 0)));
  const [payout, setPayout] = React.useState<{ from: Date; at: Date } | null>(null);
  React.useEffect(() => {
    const now = Date.now();
    setPayout({ from: new Date(now - 4 * 3.6e6), at: new Date(now + 2 * 3.6e6 + 754e3) });
  }, []);
  return (
    <div className="grid w-full grid-cols-1 gap-4 p-6 md:grid-cols-2 xl:grid-cols-3">
      <KpiCard
        label="Revenue"
        value={128430}
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        delta={12.4}
        ranges={{ "7D": wave(7, 16000, 2400, 1), "30D": wave(30, 4200, 900, 2), "90D": wave(45, 1400, 320, 3) }}
        goal={150000}
      />
      <BreakdownCard
        label="Revenue by plan"
        format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }}
        segments={[
          { label: "Enterprise", value: 62400 },
          { label: "Team", value: 38100 },
          { label: "Pro", value: 21900 },
          { label: "Starter", value: 6030 },
        ]}
      />
      <BalanceCard
        balances={{ USD: 48210.55, EUR: 44380.1, GBP: 38020.9 }}
        series={wave(20, 40000, 3000, 4)}
        actions={
          <>
            <button type="button" className="h-8 flex-1 rounded-lg bg-primary text-sm text-primary-foreground">Send</button>
            <button type="button" className="h-8 flex-1 rounded-lg border border-border text-sm">Request</button>
          </>
        }
      />
      <GoalRingCard label="Signups this month" value={842} goal={1000} />
      <CompareCard label="Refund rate" current={1.8} previous={2.4} invert format={{ style: "unit", unit: "percent", maximumFractionDigits: 1 }} />
      <PayoutCard amount={18240} from={payout?.from ?? from} at={payout?.at ?? at} />
      <div className="flex flex-col gap-2">
        <ThresholdCard label="p95 latency" value={latency} thresholds={[250, 400]} format={{ style: "unit", unit: "millisecond", maximumFractionDigits: 0 }} />
        <input type="range" min={60} max={520} value={latency} onChange={(e) => setLatency(Number(e.target.value))} aria-label="Simulate latency" />
      </div>
      <KpiCard label="Churn" value={2.1} format={{ style: "unit", unit: "percent", maximumFractionDigits: 1 }} delta={-0.4} invert deltaLabel="vs last month" series={wave(12, 3, 0.4, 5)} state="ready" />
      <KpiCard label="Active users" value={0} state="loading" />
      <div className="md:col-span-2 xl:col-span-3">
        <StatGroup
          stats={[
            { label: "MRR", value: 42800, delta: 8.1, format: { style: "currency", currency: "USD", maximumFractionDigits: 0 }, href: "#mrr" },
            { label: "Customers", value: 1284, delta: 3.2, href: "#customers" },
            { label: "Churn", value: 2.1, delta: -0.4, invert: true, format: { style: "unit", unit: "percent", maximumFractionDigits: 1 } },
            { label: "NPS", value: 61, delta: 0 },
          ]}
        />
      </div>
    </div>
  );
}
