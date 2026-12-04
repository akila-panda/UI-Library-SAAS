import { EmptyState } from "./index";

const primary =
  "inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const secondary =
  "inline-flex h-9 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export default function EmptyStateDemo() {
  return (
    <div className="grid gap-6 p-8 md:grid-cols-2">
      <div className="rounded-[var(--radius)] border border-border bg-card">
        <EmptyState
          title="No projects yet"
          description="Projects group your reports and dashboards. Create one to get started."
          action={<button className={primary}>New project</button>}
          secondaryAction={<button className={secondary}>Import</button>}
        />
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card">
        <EmptyState
          variant="search"
          title="No results for “quarterly”"
          description="Check the spelling or try a broader search term."
          action={<button className={secondary}>Clear filters</button>}
        />
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card">
        <EmptyState
          variant="error"
          size="sm"
          title="Couldn’t load activity"
          description="Something went wrong on our side."
          action={<button className={secondary}>Try again</button>}
        />
      </div>

      <div className="rounded-[var(--radius)] border border-border bg-card">
        <EmptyState
          variant="first-run"
          size="lg"
          headingLevel={2}
          title="Welcome aboard"
          description="Connect a data source and your first dashboard builds itself."
          action={<button className={primary}>Connect data</button>}
        />
      </div>
    </div>
  );
}
