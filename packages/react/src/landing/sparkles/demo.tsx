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
