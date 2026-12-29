import { CollapsibleMatrix, type MatrixGroup, type MatrixPlan } from "./index";

const cta = (label: string, primary?: boolean) => (
  <a
    href="#"
    className={
      primary
        ? "inline-flex h-9 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        : "inline-flex h-9 items-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-muted"
    }
  >
    {label}
  </a>
);

const plans: MatrixPlan[] = [
  { id: "starter", name: "Starter", price: "$0 / month", cta: cta("Start free") },
  { id: "team", name: "Team", price: "$12 / seat", badge: "Most popular", highlighted: true, cta: cta("Start trial", true) },
  { id: "business", name: "Business", price: "$29 / seat", cta: cta("Contact sales") },
];

const groups: MatrixGroup[] = [
  { id: "core", title: "Core", features: [
    { id: "projects", name: "Projects", values: { starter: "3", team: "Unlimited", business: "Unlimited" } },
    { id: "members", name: "Members", values: { starter: "Up to 5", team: "Up to 50", business: "Unlimited" } },
    { id: "storage", name: "Storage", hint: "Per workspace", values: { starter: "2 GB", team: "100 GB", business: "1 TB" } },
    { id: "history", name: "Version history", values: { starter: "7 days", team: "90 days", business: "1 year" } },
  ] },
  { id: "collab", title: "Collaboration", features: [
    { id: "comments", name: "Comments", values: { starter: true, team: true, business: true } },
    { id: "guests", name: "Guest access", values: { starter: false, team: true, business: true } },
    { id: "views", name: "Shared views", values: { starter: false, team: true, business: true } },
    { id: "realtime", name: "Real-time editing", values: { starter: false, team: true, business: true } },
  ] },
  { id: "security", title: "Security", features: [
    { id: "sso", name: "Single sign-on", values: { starter: false, team: false, business: true } },
    { id: "audit", name: "Audit log", values: { starter: false, team: false, business: true } },
    { id: "roles", name: "Custom roles", values: { starter: false, team: true, business: true } },
    { id: "residency", name: "Data residency", hint: "EU or US", values: { starter: false, team: false, business: true } },
  ] },
  { id: "support", title: "Support", features: [
    { id: "email", name: "Email support", values: { starter: true, team: true, business: true } },
    { id: "priority", name: "Priority response", values: { starter: false, team: "< 8 hours", business: "< 1 hour" } },
    { id: "manager", name: "Dedicated manager", values: { starter: false, team: false, business: true } },
  ] },
];

export default function Demo() {
  return <CollapsibleMatrix title="Compare plans" description="Open a group to see what each plan includes." plans={plans} groups={groups} />;
}
