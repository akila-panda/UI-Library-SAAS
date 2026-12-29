import { HeroMeshDashboard } from "./index";

export default function HeroMeshDashboardDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroMeshDashboard
        eyebrow="New · Live dashboards"
        title="Every number you need, one calm screen"
        description="A drifting gradient mesh behind a product view that shows the real thing."
        primaryAction={{ label: "Start free", href: "/start" }}
        secondaryAction={{ label: "Book a demo", href: "/demo" }}
      />
      <HeroMeshDashboard
        colors={["var(--chart-2)", "var(--chart-3)", "var(--chart-1)"]}
        title="Revenue, retention and growth in one view"
        description="Custom mesh colours and your own dashboard content."
        primaryAction={{ label: "Get started", href: "/docs" }}
        dashboard={{
          title: "Growth",
          stats: [
            { label: "MRR", value: "$92.4k", delta: "+9%" },
            { label: "Retention", value: "94%", delta: "+1.2%" },
            { label: "Trials", value: "1,208", delta: "+18%" },
          ],
          series: [30, 28, 34, 40, 38, 47, 52, 50, 61, 66, 70, 78],
          seriesLabel: "MRR, last 12 weeks",
          chip: { title: "Goal reached", description: "$90k MRR" },
        }}
      />
    </div>
  );
}
