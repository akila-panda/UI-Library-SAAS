import { AuroraBackground } from "./index";

const frame = "rounded-[var(--radius)] border border-border";

export default function AuroraBackgroundDemo() {
  return (
    <div className="flex w-full flex-col gap-4">
      <AuroraBackground interactive grain mask="bottom" className={frame}>
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 px-6 py-24 text-center">
          <h2 className="text-4xl font-semibold tracking-tight text-foreground">Light that moves quietly</h2>
          <p className="text-muted-foreground">A soft gradient behind your hero that leans toward what matters.</p>
          <button type="button" data-aurora-cta className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Start building
          </button>
        </div>
      </AuroraBackground>
      <div className="grid gap-4 sm:grid-cols-2">
        <AuroraBackground variant="rays" grain className={frame}>
          <p className="px-6 py-16 text-center text-foreground">Rays</p>
        </AuroraBackground>
        <AuroraBackground variant="mesh" mask="radial" className={frame}>
          <p className="px-6 py-16 text-center text-foreground">Mesh</p>
        </AuroraBackground>
      </div>
    </div>
  );
}
