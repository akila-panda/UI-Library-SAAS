import { FeaturesTimeline } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const items = [
  { meta: "Step 1", title: "Connect your data", description: "Link a database, a spreadsheet or an API. We read the schema and suggest the metrics that matter." },
  { meta: "Step 2", title: "Build your first dashboard", description: "Drag in charts, filter by any field and see changes instantly. Templates get you started in minutes." },
  { meta: "Step 3", title: "Invite your team", description: "Share a view, set who can edit and leave comments right on the numbers." },
  { meta: "Step 4", title: "Automate the weekly report", description: "Schedule a summary to land in inboxes every Monday, with the charts attached." },
  { meta: "Step 5", title: "Keep improving", description: "Usage insights show which dashboards are read and which can retire." },
];

export default function FeaturesTimelineDemo() {
  return (
    <div className="flex flex-col divide-y divide-border">
      <FeaturesTimeline title="From zero to insight in five steps" description="No setup call needed." items={items} />
      <FeaturesTimeline
        layout="alternate"
        title="Roadmap"
        description="What we shipped and what is next."
        numbered={false}
        items={[
          { meta: "Q1", title: "Dashboards 2.0", description: "Faster charts and shared filters.", icon: icon("M4 19V9m6 10V5m6 14v-7m4 7H2") },
          { meta: "Q2", title: "Automations", description: "Rules that run while you sleep.", icon: icon("M13 3 4 14h7l-1 7 9-11h-7l1-7Z") },
          { meta: "Q3", title: "Mobile apps", description: "Check the numbers anywhere.", icon: icon("M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm4 15h.01") },
          { meta: "Q4", title: "Open API", description: "Build on top of the platform.", icon: icon("m8 8-4 4 4 4m8-8 4 4-4 4m-2.500-11-3 14") },
        ]}
      />
    </div>
  );
}
