import { MetricBento, type BentoMetric } from "./index";

const metrics: BentoMetric[] = [
  { id: "requests", label: "Requests served", value: 4.2e9, compact: true, decimals: 1, size: "lg", description: "Across every region, last 12 months.", change: { value: 18.4, label: "vs last year" }, visual: { type: "line", data: [18, 22, 21, 27, 31, 30, 38, 42, 41, 49, 55, 61], label: "Monthly requests, rising over the last 12 months" } },
  { id: "teams", label: "Active teams", value: 12400, change: { value: 9.1 } },
  { id: "satisfaction", label: "Support satisfaction", value: 96, suffix: "%", size: "tall", description: "Rated good or great in the last quarter.", visual: { type: "segments", filled: 19, total: 20, label: "19 of 20 segments filled" } },
  { id: "uptime", label: "Uptime", value: 99.99, suffix: "%", decimals: 2, description: "Rolling 12-month SLA." },
  { id: "latency", label: "Median response time", value: 38, suffix: " ms", size: "wide", change: { value: -22, positive: true, label: "faster" }, visual: { type: "bars", data: [62, 58, 55, 51, 49, 47, 46, 44, 43, 41, 40, 38], label: "Response time per month, falling from 62 to 38 milliseconds" } },
  { id: "countries", label: "Countries", value: 62 },
  { id: "integrations", label: "Integrations", value: 340, suffix: "+" },
];

export default function Demo() {
  return <MetricBento title="Numbers that scale with you" description="Live figures from the last twelve months. They count up once, as you scroll to them." metrics={metrics} />;
}
