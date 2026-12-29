import { FeaturesTabs, type FeatureTab } from "./index";

function Bars({ values }: { values: number[] }) {
  return (
    <div className="flex size-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="h-3 w-28 rounded-full bg-muted" />
        <div className="h-3 w-12 rounded-full bg-primary/30" />
      </div>
      <div className="flex flex-1 items-end gap-2 border-b border-border">
        {values.map((v, i) => (
          <div key={i} style={{ height: `${v}%` }} className={i === values.length - 2 ? "flex-1 rounded-t-md bg-primary" : "flex-1 rounded-t-md bg-primary/30"} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-8 rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}

const dots = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function Rows({ count }: { count: number }) {
  return (
    <div className="flex size-full flex-col gap-3 p-5">
      <div className="h-3 w-32 rounded-full bg-muted" />
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
          <div className={`size-8 shrink-0 rounded-full ${dots[i % dots.length]}`} />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-2.5 w-1/2 rounded-full bg-foreground/20" />
            <div className="h-2 w-3/4 rounded-full bg-muted" />
          </div>
          <div className="h-5 w-12 rounded-full bg-primary/20" />
        </div>
      ))}
    </div>
  );
}

function Tiles() {
  return (
    <div className="grid size-full grid-cols-2 gap-3 p-5">
      {dots.slice(0, 4).map((c, i) => (
        <div key={i} className="flex flex-col justify-between rounded-lg border border-border bg-background p-4">
          <div className={`size-7 rounded-md ${c}`} />
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-2/3 rounded-full bg-foreground/20" />
            <div className="h-2 w-1/2 rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

const tabs: FeatureTab[] = [
  {
    id: "analytics",
    label: "Analytics",
    title: "See what is working, as it happens",
    description: "Live dashboards update the moment data lands, so you can act on a trend instead of reporting on it.",
    bullets: ["Real-time charts with no refresh", "Break down any metric by segment", "Share a view with one link"],
    visual: <Bars values={[40, 62, 48, 78, 56, 90, 70]} />,
    visualLabel: "Bar chart of weekly signups with the latest week highlighted",
  },
  {
    id: "automations",
    label: "Automations",
    title: "Hand the busywork to a rule",
    description: "Describe what should happen and when. Automations run in the background and tell you only when they need you.",
    bullets: ["Triggers from events, schedules or webhooks", "Step-by-step run history", "Pause or edit a rule at any time"],
    visual: <Rows count={3} />,
    visualLabel: "List of three automations with their status",
  },
  {
    id: "team",
    label: "Collaboration",
    title: "Everyone on the same page",
    description: "Comment in context, assign owners and keep decisions next to the work they belong to.",
    bullets: ["Comments and mentions on any item", "Roles and permissions per workspace"],
    visual: <Rows count={3} />,
    visualLabel: "Team activity feed with three recent updates",
  },
  {
    id: "integrations",
    label: "Integrations",
    title: "Connect the tools you already use",
    description: "Sync data both ways with the apps your team lives in, without writing glue code.",
    bullets: ["60+ one-click connections", "Two-way sync with conflict handling"],
    visual: <Tiles />,
    visualLabel: "Grid of four connected apps",
  },
];

export default function FeaturesTabsDemo() {
  return (
    <FeaturesTabs
      title="One product, four ways it saves you time"
      description="Pick a tab to see how each part works."
      tabs={tabs}
    />
  );
}
