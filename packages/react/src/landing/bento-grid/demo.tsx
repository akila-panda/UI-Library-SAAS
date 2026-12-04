import { BentoGrid, BentoCard } from "./index";

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const glow = (pos: string) => <div className={`absolute size-2/3 rounded-full bg-primary/15 ${pos}`} />;

export default function BentoGridDemo() {
  return (
    <div className="mx-auto max-w-5xl p-6">
      <BentoGrid>
        <BentoCard colSpan={2} href="#speed" title="Faster builds" description="Ship pages in minutes with components that are already finished."
          icon={<Icon d="M13 2 3 14h9l-1 8 10-12h-9z" />} background={glow("-top-1/4 end-0")} />
        <BentoCard rowSpan={2} title="Accessible by default" description="Keyboard, screen reader and reduced-motion support built in."
          icon={<Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5v4m0 4h.01" />} background={glow("bottom-0 start-0")} />
        <BentoCard href="#themes" cta="See themes" title="Dark and light" description="Semantic tokens adapt to either theme."
          icon={<Icon d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" />} />
        <BentoCard variant="outline" title="RTL ready" description="Logical properties throughout."
          icon={<Icon d="M4 6h16M4 12h10M4 18h16" />} />
        <BentoCard variant="glass" colSpan={2} title="Copy and own" description="Install through the shadcn registry and edit the source."
          icon={<Icon d="M8 8h12v12H8zM4 16V4h12" />} background={glow("-bottom-1/3 end-1/4")} />
      </BentoGrid>
    </div>
  );
}
