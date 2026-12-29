import { CtaSplitImage } from "./index";

// Placeholder artwork for the demo only. Replace with your own photo.
const photo =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.62 0.17 250)"/><stop offset="1" stop-color="oklch(0.55 0.23 293)"/></linearGradient></defs><rect width="800" height="800" fill="url(#a)"/><circle cx="560" cy="250" r="150" fill="white" fill-opacity=".2"/><rect x="110" y="450" width="500" height="200" rx="28" fill="white" fill-opacity=".22"/></svg>`,
  );

export default function CtaSplitImageDemo() {
  return (
    <div className="divide-y divide-border">
      <CtaSplitImage
        eyebrow="Start today"
        title="Ready to ship something you're proud of?"
        description="Join thousands of teams building calmer, faster interfaces."
        points={["Free for personal projects", "No credit card required", "Cancel anytime"]}
        primaryAction={{ label: "Get started", href: "/start" }}
        secondaryAction={{ label: "Talk to sales", href: "/contact" }}
        image={{ src: photo, alt: "Abstract gradient illustration of a team workspace", width: 800, height: 800 }}
        overlay={{ title: "Launch week", description: "Your team is live in 3 days" }}
      />
      <CtaSplitImage
        tone="primary"
        reverse
        title="Make your next launch the easy one"
        description="Brand-coloured surface with the image on the start side."
        primaryAction={{ label: "Start free", href: "/start" }}
        secondaryAction={{ label: "See pricing", href: "/pricing" }}
        note="14-day trial. No card needed."
        image={{ src: photo, alt: "Abstract gradient illustration", width: 800, height: 800 }}
      />
    </div>
  );
}
