import { Timeline } from "./index";

const items = [
  { date: "Jan 2026", title: "Private beta", content: <p>Fifty teams shipped their first pages with the kit and told us what to fix.</p> },
  { date: "Mar 2026", title: "Registry launch", content: <p>Every component installs on its own through a single shadcn command.</p> },
  { date: "Jun 2026", title: "Dashboard components", content: <p>Tables, charts and dialogs built for dense, keyboard-first apps.</p> },
  { date: "Sep 2026", title: "Pro blocks", content: <p>Full sections and pages assembled from the free components.</p> },
  { date: "Dec 2026", title: "Templates", content: <p>Three production-ready starters for landing pages and apps.</p> },
];

export default function TimelineDemo() {
  return (
    <div className="mx-auto max-w-3xl space-y-24 p-8">
      <Timeline items={items} />
      <Timeline items={items} align="alternate" />
    </div>
  );
}
