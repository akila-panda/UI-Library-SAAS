import { BorderBeam } from "./index";

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm text-muted-foreground">Light that travels the border.</p>
      {children}
    </div>
  );
}

export default function BorderBeamDemo() {
  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2">
      <Card title="Default">
        <BorderBeam />
      </Card>
      <Card title="Reverse, cool colours">
        <BorderBeam reverse size={120} duration={6} colorFrom="var(--chart-2)" colorTo="var(--chart-3)" />
      </Card>
    </div>
  );
}
