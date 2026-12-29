import { Comparison, type ComparisonColumn, type ComparisonGroup } from "./index";

const versusColumns: ComparisonColumn[] = [
  { key: "us", title: "Acme", highlighted: true, badge: "Our pick" },
  { key: "a", title: "Tool A" },
  { key: "b", title: "Tool B" },
];

const versusGroups: ComparisonGroup[] = [
  {
    rows: [
      { feature: "Real-time collaboration", values: { us: true, a: true, b: false } },
      { feature: "Offline mode", hint: "Edits sync when you reconnect", values: { us: true, a: "partial", b: false } },
      { feature: "SSO and SCIM", values: { us: true, a: false, b: true } },
      { feature: "Audit log retention", values: { us: "2 years", a: "30 days", b: "90 days" } },
      { feature: "Free plan", values: { us: true, a: true, b: false } },
    ],
  },
];

const planColumns: ComparisonColumn[] = [
  { key: "free", title: "Free", subtitle: "$0 / month" },
  { key: "pro", title: "Pro", subtitle: "$19 / month", highlighted: true, badge: "Most popular" },
  { key: "team", title: "Team", subtitle: "$49 / month" },
  { key: "ent", title: "Enterprise", subtitle: "Custom" },
];

const planGroups: ComparisonGroup[] = [
  {
    title: "Core",
    rows: [
      { feature: "Projects", values: { free: "3", pro: "Unlimited", team: "Unlimited", ent: "Unlimited" } },
      { feature: "Version history", values: { free: "7 days", pro: "1 year", team: "5 years", ent: "Unlimited" } },
      { feature: "Custom domains", values: { free: false, pro: true, team: true, ent: true } },
    ],
  },
  {
    title: "Security",
    rows: [
      { feature: "Two-factor authentication", values: { free: true, pro: true, team: true, ent: true } },
      { feature: "SSO", values: { free: false, pro: false, team: true, ent: true } },
      { feature: "Audit log", values: { free: false, pro: "partial", team: true, ent: true } },
      { feature: "Dedicated support", values: { free: false, pro: false, team: false, ent: true } },
    ],
  },
];

export default function ComparisonDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Comparison
        title="Why teams switch to Acme"
        description="An honest look at how we compare."
        columns={versusColumns}
        groups={versusGroups}
      />
      <Comparison
        variant="matrix"
        title="Compare plans"
        columns={planColumns}
        groups={planGroups}
        caption="Plan comparison"
      />
    </div>
  );
}
