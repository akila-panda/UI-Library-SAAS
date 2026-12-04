import { AuroraBackground } from "./index";

export default function AuroraBackgroundDemo() {
  return (
    <AuroraBackground className="rounded-[var(--radius)] border border-border">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-6 py-24 text-center">
        <h2 className="text-4xl font-semibold tracking-tight text-foreground">Light that moves quietly</h2>
        <p className="text-muted-foreground">A soft, CSS-only gradient behind your hero. No JavaScript loop.</p>
      </div>
    </AuroraBackground>
  );
}
