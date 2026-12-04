import { HeroSplit } from "./index";

// Placeholder artwork for the demo only. Replace with your own photo.
const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.55 0.23 293)"/><stop offset="1" stop-color="oklch(0.62 0.18 250)"/></linearGradient></defs><rect width="800" height="600" fill="url(#a)"/><circle cx="580" cy="190" r="120" fill="white" fill-opacity=".18"/><rect x="110" y="330" width="440" height="170" rx="24" fill="white" fill-opacity=".22"/></svg>`,
  );

export default function HeroSplitDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroSplit
        variant="image"
        eyebrow="New · Team workspaces"
        title="Ship the interface your users"
        highlight="actually enjoy"
        description="Animated components for landing pages and apps. Copy the source, keep the code, and launch in an afternoon."
        primaryAction={{ label: "Get started", href: "/docs" }}
        secondaryAction={{ label: "See examples", href: "/examples" }}
        image={{ src: photo, alt: "Abstract gradient illustration of a product workspace", width: 800, height: 600 }}
      />
      <HeroSplit
        variant="dashboard"
        reverse
        eyebrow="Analytics"
        title="See what changed,"
        highlight="the moment it does"
        description="Live metrics, calm motion and a layout that stays readable on every screen."
        primaryAction={{ label: "Start free", href: "/start" }}
        secondaryAction={{ label: "Book a demo", href: "/demo" }}
      />
    </div>
  );
}
