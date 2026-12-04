import { HeroDemo } from "./index";

// Placeholder artwork for the demo only. Replace with your own poster and video.
const poster =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="oklch(0.55 0.23 293)"/><stop offset="1" stop-color="oklch(0.62 0.18 250)"/></linearGradient></defs><rect width="1280" height="720" fill="url(#a)"/><rect x="160" y="130" width="960" height="460" rx="28" fill="white" fill-opacity=".2"/><rect x="220" y="200" width="320" height="30" rx="15" fill="white" fill-opacity=".5"/><rect x="220" y="260" width="620" height="18" rx="9" fill="white" fill-opacity=".3"/><rect x="220" y="300" width="520" height="18" rx="9" fill="white" fill-opacity=".3"/></svg>`,
  );

const logos = ["Northwind", "Acme", "Globex", "Initech", "Umbrella", "Hooli"].map((name) => ({ name }));

function ProductMock() {
  return (
    <div role="img" aria-label="Product screenshot: a project board with three columns" className="select-none bg-card text-card-foreground">
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="size-2.5 rounded-full bg-muted-foreground/30" />
        <span className="ms-3 text-xs text-muted-foreground">Launch plan</span>
      </div>
      <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
        {["Backlog", "In progress", "Shipped"].map((col, c) => (
          <div key={col} className="rounded-lg border border-border bg-background/50 p-3">
            <p className="text-xs font-medium text-muted-foreground">{col}</p>
            <div className="mt-3 grid gap-2">
              {Array.from({ length: 3 - (c === 2 ? 0 : c % 2) }).map((_, i) => (
                <div key={i} className="rounded-md border border-border bg-card p-3">
                  <div className="h-2 w-3/4 rounded-full bg-muted-foreground/30" />
                  <div className="mt-2 h-2 w-1/2 rounded-full bg-muted" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HeroDemoDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroDemo
        variant="video"
        eyebrow="Watch the 60-second tour"
        title="See the whole product in one minute"
        description="A muted, looping walkthrough that pauses when you scroll away."
        primaryAction={{ label: "Start free", href: "/start" }}
        secondaryAction={{ label: "Book a demo", href: "/demo" }}
        video={{ src: "/media/product-tour.mp4", poster, label: "Product tour: creating and sharing a project" }}
        logosLabel="Trusted by teams at"
        logos={logos}
      />
      <HeroDemo
        variant="tilt"
        eyebrow="Move your pointer over the screenshot"
        title="A workspace that responds to you"
        description="The screenshot leans toward your cursor on desktop and stays still on touch screens."
        primaryAction={{ label: "Get started", href: "/docs" }}
        media={<ProductMock />}
        logosLabel="Trusted by teams at"
        logos={logos}
      />
    </div>
  );
}
