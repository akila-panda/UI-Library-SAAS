import { Changelog, type ChangelogEntry } from "./index";

const entries: ChangelogEntry[] = [
  { id: "240", version: "2.4.0", date: "2026-12-02", title: "Faster dashboards and saved views", summary: "Dashboards now load in under a second, and filters can be saved per workspace.",
    changes: [
      { type: "feature", text: "Saved views: pin any filter combination to the sidebar." },
      { type: "improvement", text: "Charts render 3× faster on large datasets." },
      { type: "fix", text: "Fixed CSV export dropping the last row." },
    ] },
  { id: "231", version: "2.3.1", date: "2026-11-18", title: "Reliability fixes",
    changes: [
      { type: "fix", text: "Webhook retries no longer duplicate events." },
      { type: "fix", text: "Dark mode contrast on disabled buttons." },
    ] },
  { id: "230", version: "2.3.0", date: "2026-11-04", title: "Team roles and audit log",
    changes: [
      { type: "feature", text: "Custom roles with per-project permissions." },
      { type: "feature", text: "Audit log with 90-day retention." },
      { type: "breaking", text: "The legacy /v1/members endpoint now returns 410." },
    ] },
];

export default function ChangelogDemo() {
  return <div className="mx-auto max-w-3xl p-6"><Changelog entries={entries} /></div>;
}

export function ChangelogCardsDemo() {
  return <div className="mx-auto max-w-2xl p-6"><Changelog variant="cards" entries={entries} /></div>;
}
