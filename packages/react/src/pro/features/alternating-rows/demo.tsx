import { FeaturesAlternatingRows } from "./index";

const link =
  "inline-flex items-center rounded text-sm font-medium text-ring underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

/** Mock UI built from tokens so the demo needs no image files. */
function Mock({ children }: { children: React.ReactNode }) {
  return (
    <div aria-hidden="true" className="flex aspect-[4/3] flex-col gap-3 bg-muted/40 p-5">
      <div className="flex items-center gap-1.5">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
      </div>
      {children}
    </div>
  );
}

const bars = [38, 62, 48, 80, 66, 92, 74];

export default function FeaturesAlternatingRowsDemo() {
  return (
    <FeaturesAlternatingRows
      title="Everything your team needs, in one place"
      description="Three capabilities that replace a stack of tools."
      features={[
        {
          eyebrow: "Analytics",
          title: "See what changed, the moment it changes",
          description: "Live dashboards update as events arrive, with comparisons against the previous period built in.",
          points: ["Real-time charts with no refresh", "Compare any two date ranges", "Share a view with a link"],
          action: <a href="#" className={link}>Explore analytics</a>,
          visual: (
            <Mock>
              <div className="grid flex-1 grid-cols-7 items-end gap-2">
                {bars.map((h, i) => (
                  <span key={i} style={{ height: `${h}%` }} className="rounded-t-md bg-primary/70" />
                ))}
              </div>
            </Mock>
          ),
        },
        {
          eyebrow: "Automation",
          title: "Let routine work run itself",
          description: "Turn repeat tasks into rules that run in the background and tell you only when something needs a human.",
          points: ["Triggers, filters and actions", "Run history with one-click retry"],
          action: <a href="#" className={link}>See automations</a>,
          visual: (
            <Mock>
              {["New signup", "Has company email?", "Add to onboarding list"].map((t, i) => (
                <div key={t} className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-2.5 text-sm">
                  <span className="grid size-6 place-items-center rounded-full bg-primary/15 text-xs font-medium tabular-nums text-primary">{i + 1}</span>
                  {t}
                </div>
              ))}
            </Mock>
          ),
        },
        {
          eyebrow: "Collaboration",
          title: "Decide together, not in threads",
          description: "Comment on any chart or row, assign follow-ups and keep the decision next to the data it came from.",
          points: ["Mentions and assignments", "Activity feed per project", "Guest access with view-only links"],
          visual: (
            <Mock>
              {["Maya", "Ravi", "Noor"].map((n) => (
                <div key={n} className="flex items-start gap-3 rounded-lg border border-border bg-card p-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium">{n[0]}</span>
                  <div className="flex flex-1 flex-col gap-1.5">
                    <span className="h-2 w-1/3 rounded bg-foreground/20" />
                    <span className="h-2 w-4/5 rounded bg-border" />
                  </div>
                </div>
              ))}
            </Mock>
          ),
        },
      ]}
    />
  );
}
