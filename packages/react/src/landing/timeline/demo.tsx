import { Timeline, type TimelineItem } from "./index";

const items: TimelineItem[] = [
  { date: "Jan 2026", title: "Private beta", content: <p>Fifty teams shipped their first pages with the kit and told us what to fix.</p> },
  { date: "Mar 2026", title: "Registry launch", content: <p>Every component installs on its own through a single shadcn command.</p> },
  { date: "Jun 2026", title: "Dashboard components", content: <p>Tables, charts and dialogs built for dense, keyboard-first apps.</p> },
  { date: "Sep 2026", title: "Pro blocks", content: <p>Full sections and pages assembled from the free components.</p> },
  { date: "Dec 2026", title: "Templates", content: <p>Three production-ready starters for landing pages and apps.</p> },
];

const media = (label: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><rect width="640" height="360" fill="#6d5dfc" fill-opacity="0.18"/><text x="320" y="190" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#6d5dfc">${label}</text></svg>`,
  )}`;

const changelog: TimelineItem[] = [
  {
    date: "Dec 4, 2026",
    version: "v2.4",
    title: "Floating Navbar dock",
    tags: ["Added", "Navigation"],
    content: (
      <p>
        A dock variant with magnification on fine pointers. Read the <a href="#tl-changelog" className="text-foreground underline underline-offset-4">notes</a>.
      </p>
    ),
    media: { src: media("Dock variant"), alt: "Illustration of the dock variant", aspectRatio: "16 / 9" },
  },
  { date: "Nov 20, 2026", version: "v2.3", title: "Scroll-spy", tags: ["Added"], content: <p>The active link now follows the section you are reading.</p> },
  { date: "Nov 2, 2026", version: "v2.2.1", title: "Hydration fix", tags: ["Fixed", "Performance"], content: <p>Seeded positions match between server and client.</p> },
];

const steps: TimelineItem[] = [
  { date: "Install", title: "Add the component", content: <p>Run one command from the registry.</p> },
  { date: "Configure", title: "Pass your items", content: <p>Dates, titles and any content you like.</p> },
  { date: "Ship", title: "Deploy", content: <p>Nothing else to wire up.</p> },
];

export default function TimelineDemo() {
  return (
    <div className="mx-auto max-w-3xl space-y-24 p-8">
      <div data-testid="tl-default">
        <Timeline items={items} />
      </div>
      <div data-testid="tl-alternate">
        <Timeline items={items} align="alternate" />
      </div>
      <div id="tl-changelog" data-testid="tl-changelog">
        <Timeline items={changelog} variant="changelog" />
      </div>
      <div data-testid="tl-steps">
        <Timeline items={steps} variant="steps" />
      </div>
    </div>
  );
}
