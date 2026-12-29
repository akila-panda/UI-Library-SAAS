import { BentoShowcase, type BentoItem } from "./index";

const chart = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function Bars() {
  const v = [38, 55, 44, 72, 60, 88, 66];
  return (
    <div className="flex size-full items-end gap-2 px-6 pb-0">
      {v.map((h, i) => (
        <div key={i} style={{ height: `${h}%` }} className={i === 5 ? "flex-1 rounded-t-md bg-primary" : "flex-1 rounded-t-md bg-primary/25"} />
      ))}
    </div>
  );
}

function Stat() {
  return (
    <div className="flex size-full flex-col justify-end gap-1 px-6 pb-6">
      <span className="text-5xl font-semibold tracking-tight tabular-nums">99.99%</span>
      <span className="text-sm text-muted-foreground">uptime, last 12 months</span>
    </div>
  );
}

function Rows() {
  return (
    <div className="flex size-full flex-col gap-2.5 px-6 pb-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg border border-border bg-background p-2.5">
          <div className={`size-7 shrink-0 rounded-full ${chart[i]}`} />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-2 w-1/2 rounded-full bg-foreground/20" />
            <div className="h-2 w-3/4 rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

function Chips() {
  return (
    <div className="flex size-full flex-wrap content-end gap-2 px-6 pb-6">
      {["Slack", "Email", "Webhooks", "SSO", "SCIM", "Audit log", "API"].map((t, i) => (
        <span key={t} className={`rounded-full border border-border px-3 py-1 text-xs ${i % 3 === 0 ? "bg-primary/10 text-foreground" : "bg-background text-muted-foreground"}`}>
          {t}
        </span>
      ))}
    </div>
  );
}

const items: BentoItem[] = [
  {
    id: "analytics",
    eyebrow: "Analytics",
    title: "Know what is working the moment it happens",
    description: "Live dashboards with no refresh and no waiting for a report.",
    size: "lg",
    visual: <Bars />,
    visualLabel: "Bar chart with the latest week highlighted",
    href: "#analytics",
  },
  { id: "uptime", title: "Built to stay up", description: "Multi-region by default.", size: "sm", visual: <Stat />, visualLabel: "99.99% uptime over the last 12 months" },
  { id: "activity", title: "Every change, in one feed", size: "sm", badge: "New", visual: <Rows /> },
  { id: "integrations", eyebrow: "Connect", title: "Works with the tools you already use", description: "Push data to chat, email, your warehouse or your own endpoint.", size: "wide", visual: <Chips /> },
  { id: "security", title: "Security reviewed", description: "SSO, audit logs and fine-grained roles.", size: "md" },
  { id: "api", title: "An API that gets out of your way", description: "Typed SDKs, webhooks and a sandbox for every workspace.", size: "md", href: "#api" },
];

export default function BentoShowcaseDemo() {
  return (
    <BentoShowcase
      title="Everything in one place"
      description="A calm, fast workspace with the pieces your team actually uses."
      items={items}
    />
  );
}
