"use client";

import { EmptyState, emptyStatePresets, type EmptyStateVariant } from "./index";

const btn =
  "inline-flex h-9 items-center rounded-[calc(var(--radius)-2px)] px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

const actions: Partial<Record<EmptyStateVariant, React.ReactNode>> = {
  "no-results": <button type="button" className={`${btn} border border-border bg-background hover:bg-accent`}>Clear filters</button>,
  "no-data": <button type="button" className={`${btn} bg-primary text-primary-foreground hover:bg-primary/90`}>Add an item</button>,
  error: <button type="button" className={`${btn} bg-primary text-primary-foreground hover:bg-primary/90`}>Try again</button>,
  offline: <button type="button" className={`${btn} border border-border bg-background hover:bg-accent`}>Retry now</button>,
  "no-permission": <button type="button" className={`${btn} border border-border bg-background hover:bg-accent`}>Request access</button>,
  "first-run": <button type="button" className={`${btn} bg-primary text-primary-foreground hover:bg-primary/90`}>Create your first item</button>,
};

export default function EmptyStatesDemo() {
  const variants = Object.keys(emptyStatePresets) as EmptyStateVariant[];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {variants.map((v) => (
        <div key={v} className="rounded-[var(--radius)] border border-border bg-card">
          <EmptyState variant={v} size="sm" headingLevel={3} actions={actions[v]} />
        </div>
      ))}
    </div>
  );
}
