import * as React from "react";
import { Features, type Feature } from "./index";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const glow = (className: string) => (
  <div className={`absolute size-2/3 bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--primary)_22%,transparent),transparent)] ${className}`} />
);

const features: Feature[] = [
  { colSpan: 2, href: "#builds", title: "Ship pages in minutes", description: "Sections are finished out of the box. Pass your copy in and publish.", icon: <Icon d="M13 2 3 14h9l-1 8 10-12h-9z" />, visual: glow("-top-1/4 end-0") },
  { rowSpan: 2, title: "Accessible by default", description: "Keyboard, screen reader and reduced-motion support are built into every component.", icon: <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4m0 4h.01" />, visual: glow("bottom-0 start-0") },
  { href: "#themes", cta: "See themes", title: "Dark and light", description: "Semantic tokens follow your theme in both modes.", icon: <Icon d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" /> },
  { title: "Right-to-left ready", description: "Logical properties throughout, and motion flips with the page.", icon: <Icon d="M4 6h16M4 12h10M4 18h16" /> },
  { colSpan: 2, title: "Copy and own", description: "Install through the shadcn registry, then edit the source like any other file in your repo.", icon: <Icon d="M8 8h12v12H8zM4 16V4h12" />, visual: glow("-bottom-1/3 end-1/4") },
  { title: "Typed props", description: "Strict TypeScript with documentation on every prop.", icon: <Icon d="m8 8-5 4 5 4m8-8 5 4-5 4m-3-12-2 16" /> },
];

const grid: Feature[] = features.map(({ colSpan, rowSpan, visual, ...rest }) => rest);

export default function FeaturesDemo() {
  return (
    <div className="space-y-16">
      <Features
        title="Everything you need to ship"
        description="One library for landing pages, dashboards and the sections between."
        features={features}
      />
      <Features
        variant="icon-grid"
        title="Built for real products"
        description="Small details that save time on every project."
        features={grid.slice(0, 6)}
      />
    </div>
  );
}
