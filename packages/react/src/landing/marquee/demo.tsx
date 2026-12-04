import { Marquee } from "./index";

const logos = ["Northwind", "Acme", "Globex", "Initech", "Umbrella", "Hooli"];
const quotes = [
  "Setup took ten minutes.",
  "The calmest UI kit we've used.",
  "Our dashboards finally feel fast.",
  "Motion that explains, not distracts.",
];

function Quote({ q }: { q: string }) {
  return (
    <figure className="w-64 rounded-[var(--radius)] border border-border bg-card p-4 text-card-foreground">
      <blockquote className="text-sm">{q}</blockquote>
    </figure>
  );
}

export default function MarqueeDemo() {
  return (
    <div className="grid gap-8 p-6">
      <Marquee data-testid="mq-default" speed={30}>
        {logos.map((l) => (
          <span key={l} className="px-6 py-2 text-lg font-medium text-muted-foreground">
            {l}
          </span>
        ))}
      </Marquee>
      {/* Two rows, alternating; eases to a slow drift on hover instead of stopping; speeds up with page scroll. */}
      <Marquee data-testid="mq-rows" rows={2} speed={50} durationOnHover={140} velocity pauseOnHover>
        {quotes.map((q) => (
          <Quote key={q} q={q} />
        ))}
      </Marquee>
      {/* Drag it, flick it; autoplay returns after a short idle. */}
      <Marquee data-testid="mq-drag" direction="right" speed={36} draggable>
        {logos.map((l) => (
          <a key={l} href="#" className="rounded-md border border-border px-4 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring">
            {l}
          </a>
        ))}
      </Marquee>
      <Marquee data-testid="mq-vertical" direction="up" pixelsPerSecond={40} className="h-64">
        {quotes.map((q) => (
          <Quote key={q} q={q} />
        ))}
      </Marquee>
    </div>
  );
}
