import { DashboardShell, type NavItem } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const nav: NavItem[] = [
  { label: "Overview", href: "#overview", icon: icon("M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z") },
  { label: "Inbox", href: "#inbox", icon: icon("M4 5h16v14H4zM4 13h4l1.5 2.5h5L16 13h4"), badge: 12 },
  {
    label: "Projects",
    href: "#projects",
    icon: icon("M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"),
    children: [
      { label: "Website redesign", href: "#web" },
      { label: "Mobile app", href: "#app", badge: 3 },
      { label: "Billing revamp", href: "#billing" },
    ],
  },
  { label: "Analytics", href: "#analytics", icon: icon("M4 20V10M10 20V4M16 20v-7M22 20H2") },
  { label: "Settings", href: "#settings", icon: icon("M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 12h2m12 0h2M12 4v2m0 12v2") },
];

export default function DashboardShellDemo() {
  return (
    <DashboardShell
      nav={nav}
      className="h-[28rem] rounded-[var(--radius)] border border-border"
      logo={
        <>
          <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">A</span>
          <span className="truncate group-data-[collapsed=true]/side:sr-only">Acme</span>
        </>
      }
      header={<span className="text-sm font-medium">Dashboard</span>}
      user={
        <div className="flex items-center gap-2 p-1">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium">MK</span>
          <div className="min-w-0 text-sm group-data-[collapsed=true]/side:sr-only">
            <b className="block truncate font-medium">Maya Khan</b>
            <small className="block truncate text-muted-foreground">maya@acme.co</small>
          </div>
        </div>
      }
    >
      <div className="p-5">
        <h1 className="text-lg font-semibold">Good morning, Maya</h1>
        <p className="mt-1 text-sm text-muted-foreground">Three projects need your review today.</p>
      </div>
    </DashboardShell>
  );
}
