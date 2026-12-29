import { DotPattern } from "@/components/ui/dot-pattern";
import { NumberTicker } from "@/components/ui/number-ticker";
import * as React from "react";
import { BentoGrid, BentoCard, BentoSpacer } from "./index";
import type { BentoLook } from "./index";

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

function FeatureDemo() {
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

const LOOKS: BentoLook[] = ["feature", "hairline", "ma", "washi", "seigaiha", "editorial", "transit", "hanko"];

function LookDemo() {
  const [look, setLook] = React.useState<BentoLook>("ma");
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <div className="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label="Look">
        {LOOKS.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={look === l} onClick={() => setLook(l)} className="h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
            {l}
          </button>
        ))}
      </div>
      <BentoGrid look={look} spotlight={look !== "ma"}>
        <BentoCard key="a" featured index="01" spine="Craft" kicker="職人 · Craft" line={{ code: "C", color: "var(--chart-2)" }} title="Made with intent" description="Every interaction has a reason and a reduced-motion twin." details={<p>Motion tokens, tempo control and reduced-motion states are shared by every component, so the whole library moves as one system.</p>} />
        <BentoCard key="b" index="02" spine="Calm" kicker="静 · Calm" line={{ code: "M" }} title="Quiet by default" description="Loops pause off-screen." />
        {look === "ma" ? <BentoSpacer key="s" /> : null}
        <BentoCard key="c" index="03" spine="Ma" kicker="間 · Space" line={{ code: "S", color: "var(--chart-4)" }} title="Room to breathe" description="Space is a component too." details={<p>The ma look leaves intentional empty cells and thin keylines instead of filling every slot.</p>} />
        <BentoCard key="d" colSpan={2} index="04" spine="Own" kicker="所有 · Own" line={{ code: "O" }} title="Copy and own" description="Install from the registry and edit the source." />
      </BentoGrid>
    </div>
  );
}

function SortDemo() {
  const [order, setOrder] = React.useState<string>("");
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-2 p-6">
      <BentoGrid sortable onReorder={(k) => setOrder(k.join(" · "))}>
        {["Analytics", "Billing", "Deploys", "Logs", "Alerts", "Team"].map((t, i) => (
          <BentoCard key={t} colSpan={i === 0 ? 2 : 1} title={t} description="Drag the handle, or focus it and press Space, then arrows." />
        ))}
      </BentoGrid>
      <p className="text-center font-mono text-[11px] text-muted-foreground">{order || "Order unchanged"}</p>
    </div>
  );
}

export default function BentoGridDemo() {
  return (
    <div className="flex flex-col gap-10">
      <FeatureDemo />
      <LookDemo />
      <SortDemo />
    </div>
  );
}
