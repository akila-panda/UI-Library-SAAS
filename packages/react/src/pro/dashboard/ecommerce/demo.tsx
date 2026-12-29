"use client";

import * as React from "react";
import { EcommerceDashboard, type EcomOrder, type EcomRevenueRange } from "./index";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

const wave = (n: number, base: number, amp: number, seed: number) =>
  Array.from({ length: n }, (_, i) => Math.round(base + Math.sin((i + seed) * 0.9) * amp + i * (amp / n) * 2));

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const revenue: EcomRevenueRange[] = [
  { id: "7d", label: "7 days", points: wave(7, 4200, 900, 1).map((v, i) => ({ label: days[i], value: v })) },
  { id: "30d", label: "30 days", points: wave(30, 4000, 1200, 2).map((v, i) => ({ label: `Day ${i + 1}`, value: v })) },
  { id: "12m", label: "12 months", points: wave(12, 98000, 18000, 3).map((v, i) => ({ label: months[i], value: v })) },
];

const orders: EcomOrder[] = [
  { id: "#3042", customer: "Amara Okafor", date: "13 Dec", total: "$184.00", status: "paid" },
  { id: "#3041", customer: "Diego Marín", date: "13 Dec", total: "$62.50", status: "pending" },
  { id: "#3040", customer: "Hana Sato", date: "12 Dec", total: "$329.90", status: "shipped" },
  { id: "#3039", customer: "Lena Fischer", date: "12 Dec", total: "$48.00", status: "refunded" },
  { id: "#3038", customer: "Priya Nair", date: "11 Dec", total: "$127.25", status: "paid" },
  { id: "#3037", customer: "Tomás Rivera", date: "11 Dec", total: "$89.00", status: "failed" },
  { id: "#3036", customer: "Ife Adeyemi", date: "10 Dec", total: "$215.40", status: "shipped" },
];

export default function EcommerceDashboardDemo() {
  const [restocked, setRestocked] = React.useState<string[]>([]);
  return (
    <div className="p-4 sm:p-8">
      <EcommerceDashboard
        kpis={[
          { id: "revenue", label: "Revenue", value: 48250, format: (n) => usd.format(n), delta: 12.4, series: wave(12, 40, 10, 1) },
          { id: "orders", label: "Orders", value: 1284, delta: 4.1, series: wave(12, 90, 20, 2) },
          { id: "conversion", label: "Conversion rate", value: 3.8, format: (n) => `${n.toFixed(1)}%`, delta: -0.6, series: wave(12, 30, 6, 4) },
          { id: "aov", label: "Average order value", value: 37.6, format: (n) => usd.format(n), delta: 2.3, series: wave(12, 35, 5, 5) },
        ]}
        revenue={revenue}
        formatRevenue={(n) => usd.format(n)}
        orders={orders}
        onOrderClick={() => {}}
        topProducts={[
          { id: "p1", name: "Merino crew sweater", sold: 412, revenue: "$24,720" },
          { id: "p2", name: "Canvas tote", sold: 355, revenue: "$8,875" },
          { id: "p3", name: "Ceramic pour-over set", sold: 241, revenue: "$14,460" },
          { id: "p4", name: "Linen throw", sold: 188, revenue: "$9,400" },
        ]}
        lowStock={[
          { id: "s1", name: "Merino crew sweater (M)", stock: 3, threshold: 20 },
          { id: "s2", name: "Canvas tote (natural)", stock: 0, threshold: 25 },
          { id: "s3", name: "Linen throw (sage)", stock: 8, threshold: 20 },
        ].filter((s) => !restocked.includes(s.id))}
        onRestock={(id) => setRestocked((r) => [...r, id])}
      />
    </div>
  );
}
