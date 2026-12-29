import { HeroVideoBackground } from "./index";

// Placeholder artwork for the demo only. Replace with your own poster and clip.
const poster =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.55 0.23 293)"/><stop offset="1" stop-color="oklch(0.62 0.18 250)"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/><circle cx="1180" cy="260" r="220" fill="white" fill-opacity=".14"/><circle cx="340" cy="640" r="280" fill="white" fill-opacity=".1"/></svg>`,
  );

export default function HeroVideoBackgroundDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroVideoBackground
        video={{ src: "/media/hero-loop.mp4", type: "video/mp4", poster }}
        eyebrow="Now in public beta"
        title="Software that feels as good as it works"
        description="A calm, looping backdrop that pauses when you scroll away."
        primaryAction={{ label: "Get started", href: "/start" }}
        secondaryAction={{ label: "Watch the film", href: "/film" }}
      />
      <HeroVideoBackground
        align="start"
        scrim={0.75}
        video={{ src: "/media/hero-loop.mp4", type: "video/mp4", poster }}
        title="Built for teams that move fast"
        description="Start-aligned copy over a stronger scrim for busy footage."
        primaryAction={{ label: "Book a demo", href: "/demo" }}
      />
    </div>
  );
}
