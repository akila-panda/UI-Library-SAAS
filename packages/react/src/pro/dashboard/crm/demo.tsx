"use client";

import { CrmDashboard, type CrmDeal, type CrmStage } from "./index";

const stages: CrmStage[] = [
  { id: "lead", label: "Lead" },
  { id: "qualified", label: "Qualified" },
  { id: "proposal", label: "Proposal" },
  { id: "won", label: "Won" },
];

const deals: CrmDeal[] = [
  { id: "d1", title: "Platform rollout", company: "Northwind Labs", value: 48000, stage: "proposal", owner: "Maya Khan", due: "Closes Dec 20" },
  { id: "d2", title: "Annual renewal", company: "Acme Corp", value: 21000, stage: "qualified", owner: "Sam Ortiz", due: "Closes Jan 8" },
  { id: "d3", title: "Pilot program", company: "Globex", value: 9500, stage: "lead", owner: "Maya Khan" },
  { id: "d4", title: "Team expansion", company: "Initech", value: 15500, stage: "lead", owner: "Lee Wong" },
  { id: "d5", title: "Enterprise plan", company: "Umbrella", value: 72000, stage: "qualified", owner: "Sam Ortiz", due: "Closes Feb 2" },
  { id: "d6", title: "Support add-on", company: "Hooli", value: 6200, stage: "won", owner: "Lee Wong" },
  { id: "d7", title: "Data migration", company: "Stark Co", value: 33000, stage: "won", owner: "Maya Khan" },
];

export default function CrmDemo() {
  return (
    <div className="p-4 sm:p-6">
      <CrmDashboard
        title="Sales pipeline"
        description="Q4 deals across your team."
        stages={stages}
        deals={deals}
        onDealMove={(d, to) => console.log("move", d.id, to)}
        onDealClick={(d) => console.log("open", d.id)}
        actions={<button className="h-9 rounded-lg bg-primary px-3 text-sm font-medium text-primary-foreground">New deal</button>}
        activity={[
          { id: "a1", text: <><b>Maya</b> moved Platform rollout to Proposal</>, time: "5 min ago" },
          { id: "a2", text: <><b>Lee</b> closed Data migration for $33,000</>, time: "2 h ago" },
          { id: "a3", text: <><b>Sam</b> added Enterprise plan</>, time: "Yesterday" },
        ]}
      />
    </div>
  );
}
