import { FeaturesStickyStory, type StoryStep } from "./index";

function Bars({ values }: { values: number[] }) {
  return (
    <div className="flex size-full flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <div className="h-3 w-28 rounded-full bg-muted" />
        <div className="h-3 w-12 rounded-full bg-primary/30" />
      </div>
      <div className="flex flex-1 items-end gap-2 border-b border-border">
        {values.map((v, i) => (
          <div key={i} style={{ height: `${v}%` }} className={i === values.length - 2 ? "flex-1 rounded-t-md bg-primary" : "flex-1 rounded-t-md bg-primary/30"} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-8 rounded-md bg-muted" />
        ))}
      </div>
    </div>
  );
}

const dots = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];

function Rows({ count }: { count: number }) {
  return (
    <div className="flex size-full flex-col gap-3 p-5">
      <div className="h-3 w-32 rounded-full bg-muted" />
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
          <div className={`size-8 shrink-0 rounded-full ${dots[i % dots.length]}`} />
          <div className="flex flex-1 flex-col gap-1.5">
            <div className="h-2.5 w-1/2 rounded-full bg-foreground/20" />
            <div className="h-2 w-3/4 rounded-full bg-muted" />
          </div>
          <div className="h-5 w-12 rounded-full bg-primary/20" />
        </div>
      ))}
    </div>
  );
}

function Tiles() {
  return (
    <div className="grid size-full grid-cols-2 gap-3 p-5">
      {dots.slice(0, 4).map((c, i) => (
        <div key={i} className="flex flex-col justify-between rounded-lg border border-border bg-background p-4">
          <div className={`size-7 rounded-md ${c}`} />
          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-2/3 rounded-full bg-foreground/20" />
            <div className="h-2 w-1/2 rounded-full bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}

const steps: StoryStep[] = [
  {
    id: "connect",
    eyebrow: "Step 1",
    title: "Connect your data",
    description: "Link the tools you already use. Your first sync finishes in minutes, not days.",
    bullets: ["One-click connections", "Read-only by default"],
    visual: <Tiles />,
    visualLabel: "Grid of connected apps",
  },
  {
    id: "model",
    eyebrow: "Step 2",
    title: "Shape it into something useful",
    description: "Clean, join and label your data with a visual editor. Every change is versioned.",
    bullets: ["Drag-and-drop transforms", "Roll back any change"],
    visual: <Rows count={3} />,
    visualLabel: "List of data models with their status",
  },
  {
    id: "see",
    eyebrow: "Step 3",
    title: "See the story in the numbers",
    description: "Turn any model into a chart in a few clicks, then watch it update as new data arrives.",
    visual: <Bars values={[30, 44, 52, 40, 66, 82, 74]} />,
    visualLabel: "Bar chart of monthly revenue",
  },
  {
    id: "share",
    eyebrow: "Step 4",
    title: "Share it with the team",
    description: "Send a live view to anyone. They always see the latest numbers, never a stale export.",
    bullets: ["Link, embed or schedule", "Per-viewer permissions"],
    visual: <Rows count={3} />,
    visualLabel: "Shared views with three recipients",
  },
];

export default function FeaturesStickyStoryDemo() {
  return (
    <FeaturesStickyStory
      title="From raw data to a shared answer"
      description="Four steps, one calm workflow."
      steps={steps}
    />
  );
}
