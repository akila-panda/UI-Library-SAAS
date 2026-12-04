import { DotPattern } from "./index";

function Frame({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative flex h-48 items-center justify-center overflow-hidden rounded-[var(--radius)] border border-border bg-background">
      {children}
      <span className="relative text-sm font-medium text-foreground">{title}</span>
    </div>
  );
}

export default function DotPatternDemo() {
  return (
    <div className="grid gap-4 p-8 sm:grid-cols-2">
      <Frame title="Dots · radial"><DotPattern /></Frame>
      <Frame title="Grid · top"><DotPattern pattern="grid" gap={24} fade="top" /></Frame>
      <Frame title="Cross · bottom"><DotPattern pattern="cross" gap={20} fade="bottom" /></Frame>
      <Frame title="Dots · glow"><DotPattern glow gap={18} size={1.2} /></Frame>
    </div>
  );
}
