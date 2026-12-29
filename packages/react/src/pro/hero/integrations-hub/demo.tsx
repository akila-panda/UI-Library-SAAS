import { HeroIntegrationsHub } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const nodes = [
  { name: "Calendar", icon: icon("M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z") },
  { name: "Mail", icon: icon("M4 6h16v12H4zM4 7l8 6 8-6") },
  { name: "Chat", icon: icon("M5 5h14a1 1 0 011 1v9a1 1 0 01-1 1H10l-5 4v-4a1 1 0 01-1-1V6a1 1 0 011-1z") },
  { name: "Storage", icon: icon("M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7") },
  { name: "Billing", icon: icon("M3 7h18v10H3zM3 11h18M7 15h3") },
  { name: "Analytics", icon: icon("M5 20V10M12 20V4M19 20v-7") },
];

const center = (
  <svg viewBox="0 0 24 24" className="size-9 text-primary" fill="currentColor" aria-hidden="true">
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
  </svg>
);

export default function HeroIntegrationsHubDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroIntegrationsHub
        eyebrow="120+ integrations"
        title="Connect the tools your team already uses"
        description="One place that talks to your calendar, inbox, chat and billing, with data that stays in sync."
        primaryAction={{ label: "Browse integrations", href: "/integrations" }}
        secondaryAction={{ label: "Read the docs", href: "/docs" }}
        hub={{ center, nodes, label: "Supported integrations" }}
      />
      <HeroIntegrationsHub
        reverse
        title="Your stack, wired together"
        description="Hub on the start side, with four nodes and slower beams."
        primaryAction={{ label: "Get started", href: "/start" }}
        duration={5}
        hub={{ center, nodes: nodes.slice(0, 4) }}
      />
    </div>
  );
}
