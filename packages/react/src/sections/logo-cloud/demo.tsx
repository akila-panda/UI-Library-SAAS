import { LogoCloud, type Logo } from "./index";

const mark = (name: string, tone: string, shape: React.ReactNode): Logo => ({
  name,
  logo: (
    <span className="inline-flex items-center gap-2 text-base font-semibold tracking-tight text-foreground">
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`size-6 fill-current ${tone}`}>{shape}</svg>
      {name}
    </span>
  ),
  href: "#" + name.toLowerCase(),
});

const logos: Logo[] = [
  mark("Kelvora", "text-chart-1", <circle cx="12" cy="12" r="9" />),
  mark("Brightleaf", "text-chart-2", <path d="M12 3c6 2 8 8 4 14-1 2-3 3-4 4-1-1-3-2-4-4C4 11 6 5 12 3z" />),
  mark("Orbitly", "text-chart-3", <path d="M12 3a9 9 0 1 0 9 9h-4a5 5 0 1 1-5-5z" />),
  mark("Pinewick", "text-chart-4", <path d="M12 3 21 20H3z" />),
  mark("Halvex", "text-chart-5", <rect x="4" y="4" width="16" height="16" rx="4" />),
  mark("Quantaro", "text-chart-1", <path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" />),
];

export default function LogoCloudDemo() {
  return (
    <div className="flex flex-col gap-6">
      <LogoCloud title="Trusted by fast-moving teams" logos={logos} />
      <LogoCloud title="Trusted by fast-moving teams" logos={logos} variant="marquee" />
    </div>
  );
}
