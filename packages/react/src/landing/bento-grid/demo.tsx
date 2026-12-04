import { DotPattern } from "../dot-pattern";
import { NumberTicker } from "../number-ticker";
import { BentoGrid, BentoCard } from "./index";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const glow = (pos: string) => <div className={`absolute size-2/3 rounded-full bg-primary/15 ${pos}`} />;

const metric = (
  <div className="absolute inset-0">
    <DotPattern className="text-border" />
    <div className="absolute start-6 top-6 text-5xl font-medium text-foreground">
      <NumberTicker value={12480} locale="en-US" />
      <p className="text-sm font-normal text-muted-foreground">deploys this week</p>
    </div>
  </div>
);

const activity = (
  <div className="absolute inset-x-6 top-6 flex flex-col gap-2">
    {["w-3/4", "w-1/2", "w-2/3"].map((width) => (
      <div key={width} className="flex animate-pulse items-center gap-2">
        <span className="size-2 rounded-full bg-primary" />
        <span className={`h-2 rounded-full bg-muted ${width}`} />
      </div>
    ))}
  </div>
);

export default function BentoGridDemo() {
  return (
    <div className="mx-auto w-full max-w-5xl p-6">
      <BentoGrid spotlight>
        <BentoCard featured href="#speed" title="Faster builds" description="Ship pages in minutes with components that are already finished."
          icon={<Icon d="M13 2 3 14h9l-1 8 10-12h-9z" />} background={metric} />
        <BentoCard href="#activity" cta="See activity" title="Live activity" description="Every change, as it lands."
          background={activity} />
        <BentoCard title="Accessible by default" description="Keyboard and screen reader support built in."
          icon={<Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4m0 4h.01" />} />
        <BentoCard colSpan={2} href="#themes" cta="See themes" title="Dark and light" description="Semantic tokens adapt to either theme."
          icon={<Icon d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />} background={glow("-top-1/4 end-0")} />
        <BentoCard variant="outline" title="RTL ready" description="Logical properties throughout."
          icon={<Icon d="M4 6h16M4 12h10M4 18h16" />} />
        <BentoCard title="Calm motion" description="Reduced motion is a real state."
          icon={<Icon d="M4 12h16" />} />
        <BentoCard variant="glass" colSpan={2} title="Copy and own" description="Install through the shadcn registry and edit the source."
          icon={<Icon d="M8 8h12v12H8zM4 16V4h12" />} background={glow("-bottom-1/3 end-1/4")} />
      </BentoGrid>
    </div>
  );
}
