import { Pricing, type PricingPlan } from "./index";

const three: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For side projects and trying things out.",
    price: { monthly: 0, yearly: 0 },
    features: ["Up to 3 projects", "Community support", "Core components"],
    cta: { label: "Start free", href: "/start" },
  },
  {
    id: "pro",
    name: "Pro",
    description: "For teams shipping product every week.",
    price: { monthly: 29, yearly: 24 },
    featured: true,
    badge: "Most popular",
    features: ["Unlimited projects", "Priority support", "All sections and templates", "Private registry"],
    cta: { label: "Get Pro", href: "/buy/pro" },
  },
  {
    id: "team",
    name: "Team",
    description: "For companies that need seats and control.",
    price: { monthly: 79, yearly: 66 },
    features: ["10 seats included", "Shared license keys", "Onboarding call", "Invoice billing"],
    cta: { label: "Get Team", href: "/buy/team" },
  },
];

const two: PricingPlan[] = [
  {
    id: "pro",
    name: "Pro",
    description: "Everything you need to ship.",
    price: { monthly: 29, yearly: 24 },
    features: ["Unlimited projects", "Priority support", "All sections and templates"],
    cta: { label: "Get Pro", href: "/buy/pro" },
  },
  {
    id: "team",
    name: "Team",
    description: "Seats, shared keys and invoicing.",
    price: { monthly: 79, yearly: 66 },
    featured: true,
    badge: "Best value",
    features: ["10 seats included", "Shared license keys", "Onboarding call"],
    cta: { label: "Get Team", href: "/buy/team" },
  },
];

export default function PricingDemo() {
  return (
    <div className="divide-y divide-border">
      <Pricing
        variant="three"
        title="Simple pricing that scales with you"
        description="Start free. Upgrade when your team needs more."
        plans={three}
        yearlySaving="Save 17%"
        note="Prices in USD. Cancel anytime."
      />
      <Pricing
        variant="two"
        defaultBilling="yearly"
        title="Pick a plan, compare the details"
        description="Two plans, one clear difference."
        plans={two}
        yearlySaving="Save 17%"
        comparison={{
          caption: "Feature comparison",
          rows: [
            { label: "Projects", values: ["Unlimited", "Unlimited"] },
            { label: "Seats", values: ["1", "10"] },
            { label: "Private registry", values: [true, true] },
            { label: "Shared license keys", values: [false, true] },
            { label: "Invoice billing", values: [false, true] },
          ],
        }}
      />
    </div>
  );
}
