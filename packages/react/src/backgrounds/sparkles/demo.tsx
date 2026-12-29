import { Sparkles } from "./index";

export default function SparklesDemo() {
  return (
    <div className="mx-auto grid max-w-3xl gap-8 p-8">
      <Sparkles className="flex h-56 items-center justify-center overflow-hidden rounded-[var(--radius)] border border-border bg-card">
        <div className="text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">Quietly alive</h2>
          <p className="mt-1 text-sm text-muted-foreground">A background that twinkles without stealing focus.</p>
        </div>
      </Sparkles>

      <div className="grid grid-cols-3 gap-3">
        <Sparkles shape="star" density={30} maxSize={1.6} className="flex h-32 items-end rounded-[var(--radius)] border border-border p-3 font-mono text-[11px] text-muted-foreground uppercase">
          Stars
        </Sparkles>
        <Sparkles drift="up" color="var(--chart-1)" density={60} className="flex h-32 items-end rounded-[var(--radius)] border border-border p-3 font-mono text-[11px] text-muted-foreground uppercase">
          Embers (drift up)
        </Sparkles>
        <Sparkles drift="down" shape="plus" color="var(--foreground)" density={50} className="flex h-32 items-end rounded-[var(--radius)] border border-border p-3 font-mono text-[11px] text-muted-foreground uppercase">
          Snow (drift down)
        </Sparkles>
      </div>

      <p className="text-center text-4xl font-semibold tracking-tight text-foreground">
        Ship{" "}
        <Sparkles mode="text" color="var(--ring)" density={140} maxSize={1.8}>
          <span className="text-primary">finished</span>
        </Sparkles>{" "}
        interfaces
      </p>
    </div>
  );
}
