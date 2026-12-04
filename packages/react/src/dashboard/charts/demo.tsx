import { AreaChart, BarChart, DonutChart, LineChart, Sparkline } from "./index";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const series = months.map((month, i) => ({
  month,
  revenue: 4200 + Math.round(1800 * Math.sin(i / 2)) + i * 320,
  expenses: 2800 + Math.round(900 * Math.cos(i / 3)) + i * 110,
}));
const channels = [
  { channel: "Direct", visits: 4200 },
  { channel: "Search", visits: 3100 },
  { channel: "Social", visits: 1800 },
  { channel: "Email", visits: 1200 },
  { channel: "Referral", visits: 700 },
];
const usd = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export default function ChartsDemo() {
  return (
    <div className="mx-auto grid max-w-4xl gap-10 p-8">
      <AreaChart title="Revenue and expenses" data={series} index="month" categories={["revenue", "expenses"]} valueFormatter={usd} />
      <div className="grid gap-10 sm:grid-cols-2">
        <BarChart title="Revenue by month" data={series} index="month" categories={["revenue"]} valueFormatter={usd} showLegend={false} />
        <LineChart title="Expenses trend" data={series} index="month" categories={["expenses"]} colors={["var(--chart-4)"]} valueFormatter={usd} showLegend={false} />
      </div>
      <div className="flex flex-wrap items-center gap-10">
        <DonutChart title="Visits by channel" className="max-w-xs" data={channels} index="channel" categories={["visits"]} />
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          Weekly signups <Sparkline data={[12, 18, 14, 22, 19, 28, 31]} />
        </div>
      </div>
    </div>
  );
}
