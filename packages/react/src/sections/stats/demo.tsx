import { Stats, type StatItem } from "./index";

const stats: StatItem[] = [
  { value: 12400, suffix: "+", label: "Teams shipping with us", trend: { value: 18.2 }, description: "vs last quarter" },
  { value: 99.99, suffix: "%", decimals: 2, label: "Uptime, last 12 months", description: "Across all regions" },
  { value: 48, suffix: " ms", label: "Median response time", trend: { value: -12 }, description: "Lower is better" },
  { value: 4.9, suffix: " / 5", decimals: 1, label: "Average customer rating", description: "From 3,200 reviews" },
];

export default function StatsDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Stats
        title="Numbers that hold up"
        description="Real usage from the last 12 months, updated every quarter."
        stats={stats}
      />
      <Stats variant="cards" title="The same numbers, as cards" stats={stats} />
    </div>
  );
}
