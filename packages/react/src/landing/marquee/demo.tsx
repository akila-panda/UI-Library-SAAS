import { Marquee } from "./index";

const logos = ["Northwind", "Acme", "Globex", "Initech", "Umbrella", "Hooli"];
const quotes = [
  "Setup took ten minutes.",
  "The calmest UI kit we've used.",
  "Our dashboards finally feel fast.",
  "Motion that explains, not distracts.",
];

export default function MarqueeDemo() {
  return (
    <div className="grid gap-8 p-6">
      <Marquee speed={30}>
        {logos.map((l) => (
          <span key={l} className="px-6 py-2 text-lg font-medium text-muted-foreground">
            {l}
          </span>
        ))}
      </Marquee>
      <Marquee direction="up" speed={24} className="h-64">
        {quotes.map((q) => (
          <figure key={q} className="w-72 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground">
            <blockquote className="text-sm">{q}</blockquote>
          </figure>
        ))}
      </Marquee>
      <Marquee direction="right" speed={36}>
        {logos.map((l) => (
          <a key={l} href="#" className="rounded-md border border-border px-4 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {l}
          </a>
        ))}
      </Marquee>
    </div>
  );
}
