import { WavyBackground } from "./index";

export default function WavyBackgroundDemo() {
  return (
    <div className="grid gap-6">
      <WavyBackground interactive className="flex min-h-80 flex-col items-center justify-center gap-3 rounded-[var(--radius)] border border-border p-8 text-center">
        <h2 className="text-3xl font-semibold text-foreground">Ship interfaces that feel alive</h2>
        <p className="max-w-md text-muted-foreground">Calm, layered motion behind your hero content.</p>
      </WavyBackground>
      <WavyBackground
        waveCount={3}
        speed="fast"
        amplitude={1.4}
        blur={4}
        colors={["var(--chart-2)", "var(--chart-3)", "var(--chart-1)"]}
        className="flex min-h-56 items-center justify-center rounded-[var(--radius)] border border-border p-8"
      >
        <p className="text-xl font-medium text-foreground">Fast, three waves</p>
      </WavyBackground>
    </div>
  );
}
