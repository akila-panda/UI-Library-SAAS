"use client";

import { DashboardOverview, type DashboardRow } from "./index";

const money = (n: number) => `$${new Intl.NumberFormat().format(Math.round(n))}`;
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const series = {
  index: "month",
  categories: ["Revenue", "Costs"],
  valueFormatter: money,
  data: months.map((m, i) => ({ month: m, Revenue: 18000 + i * 2100 + (i % 3) * 1800, Costs: 11000 + i * 900 + (i % 2) * 1200 })),
};
const kpis = [
  { id: "rev", label: "Revenue", value: 48210, change: 12.4, format: money, sparkline: [4, 6, 5, 8, 7, 10, 12] },
  { id: "users", label: "Active users", value: 12840, change: 4.1, sparkline: [8, 7, 9, 9, 11, 10, 12] },
  { id: "conv", label: "Conversion", value: 3.6, change: -0.8, format: (n: number) => `${n.toFixed(1)}%`, sparkline: [6, 7, 6, 5, 5, 4, 4] },
  { id: "mrr", label: "MRR", value: 21300, change: 6.7, format: money, sparkline: [3, 4, 4, 6, 7, 8, 9] },
];
const badge = (t: string, ok: boolean) => (
  <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${ok ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>{t}</span>
);
const rows: DashboardRow[] = [
  { id: "1", name: "Northwind Labs", plan: "Scale", status: badge("Active", true), mrr: "$1,200" },
  { id: "2", name: "Acme Corp", plan: "Team", status: badge("Active", true), mrr: "$480" },
  { id: "3", name: "Globex", plan: "Team", status: badge("Trial", false), mrr: "$0" },
  { id: "4", name: "Initech", plan: "Starter", status: badge("Active", true), mrr: "$96" },
  { id: "5", name: "Umbrella", plan: "Scale", status: badge("Past due", false), mrr: "$1,200" },
];
const columns = [
  { key: "name", header: "Customer" },
  { key: "plan", header: "Plan" },
  { key: "status", header: "Status" },
  { key: "mrr", header: "MRR", align: "end" as const },
];

export default function DashboardDemo() {
  return (
    <div className="p-4 sm:p-6">
      <DashboardOverview
        title="Overview"
        description="Performance for the last 12 months."
        kpis={kpis}
        chart={series}
        chartTitle="Revenue vs. costs"
        breakdown={[{ label: "Direct", value: 46 }, { label: "Search", value: 28 }, { label: "Referral", value: 16 }, { label: "Social", value: 10 }]}
        breakdownTitle="Traffic sources"
        tableTitle="Top customers"
        columns={columns}
        rows={rows}
      />
    </div>
  );
}

export function SaasAdminDemo() {
  return (
    <div className="p-4 sm:p-6">
      <DashboardOverview
        variant="saas-admin"
        title="Admin"
        description="Accounts and usage across all workspaces."
        kpis={kpis}
        chart={{ ...series, data: series.data.slice(6) }}
        chartTitle="Signups by month"
        activity={[
          { id: "a", title: "Northwind Labs upgraded to Scale", detail: "+$720 MRR", time: "2 min ago" },
          { id: "b", title: "Globex started a trial", time: "1 h ago" },
          { id: "c", title: "Payment failed for Umbrella", detail: "Retry scheduled", time: "3 h ago" },
          { id: "d", title: "12 new users joined Acme Corp", time: "Yesterday" },
        ]}
        tableTitle="Recent accounts"
        columns={columns}
        rows={rows}
      />
    </div>
  );
}
