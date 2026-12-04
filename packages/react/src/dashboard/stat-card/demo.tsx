import { StatCard } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

export default function StatCardDemo() {
  return (
    <div className="grid gap-4 p-8 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Revenue"
        value={48290}
        prefix="$"
        change={12.4}
        changeLabel="vs last month"
        sparkline={[12, 14, 13, 17, 16, 21, 20, 26, 24, 31]}
        icon={icon("M12 3v18M16.5 7.5c0-1.7-2-3-4.5-3s-4.5 1.3-4.5 3 2 2.7 4.5 3 4.5 1.3 4.5 3-2 3-4.5 3-4.5-1.3-4.5-3")}
      />
      <StatCard
        label="Active users"
        value={2840}
        change={-3.1}
        changeLabel="vs last month"
        sparkline={[30, 28, 31, 29, 27, 28, 25, 26, 24, 23]}
        icon={icon("M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7")}
      />
      <StatCard
        label="Churn rate"
        value={1.8}
        decimals={1}
        suffix="%"
        change={-0.4}
        invertTone
        changeLabel="vs last month"
        sparkline={[2.6, 2.4, 2.5, 2.2, 2.1, 2.0, 1.9, 1.8]}
      />
      <StatCard label="Plan" value="Pro" change={0} changeLabel="renews 12 Jan" />
    </div>
  );
}
