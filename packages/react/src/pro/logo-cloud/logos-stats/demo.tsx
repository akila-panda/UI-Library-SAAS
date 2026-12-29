import { LogoCloudLogosStats, type LogoItem, type LogoStat } from "./index";

const Mark = ({ shape, tone, name }: { shape: "circle" | "square" | "tri" | "diamond"; tone: string; name: string }) => (
  <>
    <svg viewBox="0 0 24 24" className={tone} aria-hidden="true">
      {shape === "circle" && <circle cx="12" cy="12" r="10" />}
      {shape === "square" && <rect x="3" y="3" width="18" height="18" rx="4" />}
      {shape === "tri" && <path d="M12 2 22 21H2z" />}
      {shape === "diamond" && <path d="m12 1 11 11-11 11L1 12z" />}
    </svg>
    {name}
  </>
);

const logos: LogoItem[] = [
  { name: "Lumen", logo: <Mark shape="circle" tone="fill-chart-1" name="Lumen" />, href: "#lumen" },
  { name: "Orbit", logo: <Mark shape="square" tone="fill-chart-2" name="Orbit" />, href: "#orbit" },
  { name: "Kiln", logo: <Mark shape="tri" tone="fill-chart-3" name="Kiln" />, href: "#kiln" },
  { name: "Fieldnote", logo: <Mark shape="diamond" tone="fill-chart-4" name="Fieldnote" />, href: "#fieldnote" },
  { name: "Paperplane", logo: <Mark shape="tri" tone="fill-chart-5" name="Paperplane" />, href: "#paperplane" },
  { name: "Atelier", logo: <Mark shape="circle" tone="fill-chart-2" name="Atelier" />, href: "#atelier" },
];

const stats: LogoStat[] = [
  { value: 4200, suffix: "+", label: "Teams shipping with us" },
  { value: 99.9, suffix: "%", decimals: 1, label: "Uptime, last 12 months" },
  { value: 38, prefix: "<", suffix: " ms", label: "Median response time" },
];

export default function LogoCloudLogosStatsDemo() {
  return (
    <div className="space-y-8">
      <LogoCloudLogosStats
        eyebrow="Trusted worldwide"
        title="Teams of every size build with us"
        description="From two-person startups to global platforms."
        logos={logos}
        stats={stats}
      />
      <LogoCloudLogosStats columns={3} logos={logos.slice(0, 3)} stats={stats.slice(0, 2)} data-testid="logos-compact" />
    </div>
  );
}
