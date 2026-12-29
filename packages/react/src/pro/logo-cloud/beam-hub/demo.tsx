import { LogoCloudBeamHub } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const sources = [
  { name: "Forms", icon: icon("M6 3h12v18H6zM9 8h6M9 12h6M9 16h3") },
  { name: "Payments", icon: icon("M3 7h18v10H3zM3 11h18M7 15h3") },
  { name: "Support", icon: icon("M5 5h14a1 1 0 011 1v9a1 1 0 01-1 1H10l-5 4v-4a1 1 0 01-1-1V6a1 1 0 011-1z") },
  { name: "Product", icon: icon("M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5") },
];
const destinations = [
  { name: "Warehouse", icon: icon("M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7") },
  { name: "Analytics", icon: icon("M5 20V10M12 20V4M19 20v-7") },
  { name: "Mail", icon: icon("M4 6h16v12H4zM4 7l8 6 8-6") },
];
const center = (
  <svg viewBox="0 0 24 24" className="size-9 text-primary" fill="currentColor" aria-hidden="true">
    <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
  </svg>
);

export default function LogoCloudBeamHubDemo() {
  return (
    <div className="divide-y divide-border">
      <LogoCloudBeamHub
        title="Every tool in, every tool out"
        description="One pipeline connects what you collect to where it needs to go."
        sources={sources}
        destinations={destinations}
        center={center}
        sourcesLabel="Where data comes from"
        destinationsLabel="Where data goes"
        action={{ label: "Browse all integrations", href: "/integrations" }}
      />
      <LogoCloudBeamHub
        title="A simpler flow"
        sources={sources.slice(0, 2)}
        destinations={destinations.slice(0, 2)}
        center={center}
        duration={5}
      />
    </div>
  );
}
