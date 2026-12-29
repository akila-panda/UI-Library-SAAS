import { PublicRoadmap, type RoadmapItem } from "./index";

const items: RoadmapItem[] = [
  { id: "1", status: "planned", title: "Scheduled exports", description: "Send a CSV of any report to your inbox on a schedule.", tags: ["Reports"], votes: 214, date: "Q1 2027" },
  { id: "2", status: "planned", title: "Dark mode for the mobile app", tags: ["Mobile"], votes: 168, date: "Q1 2027" },
  { id: "3", status: "planned", title: "Granular permissions", description: "Control who can view, edit and share each project.", tags: ["Security", "Teams"], votes: 143, voted: true, date: "Q2 2027" },
  { id: "4", status: "in-progress", title: "Public API v2", description: "Webhooks, cursor pagination and per-key rate limits.", tags: ["Developers"], votes: 389, date: "2027-01-20" },
  { id: "5", status: "in-progress", title: "Real-time comments", description: "See replies appear as teammates type.", tags: ["Teams"], votes: 122, date: "2027-02-03" },
  { id: "6", status: "shipped", title: "Single sign-on", description: "SAML and OIDC for every paid plan.", tags: ["Security"], votes: 301, date: "2026-11-18" },
  { id: "7", status: "shipped", title: "Keyboard shortcuts everywhere", tags: ["Reports", "Teams"], votes: 96, date: "2026-10-30" },
  { id: "8", status: "shipped", title: "Faster dashboards", description: "Median load time down by a third.", tags: ["Reports"], votes: 77, date: "2026-10-09" },
];

export default function Demo() {
  return <PublicRoadmap title="What we are building" description="Vote for what matters to you. We read every vote." items={items} />;
}
