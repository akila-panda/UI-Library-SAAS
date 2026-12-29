import { PricingEnterprise } from "./index";

const wait = () => new Promise<void>((r) => setTimeout(r, 800));

export default function PricingEnterpriseDemo() {
  return (
    <div className="divide-y divide-border">
      <PricingEnterprise
        eyebrow="Enterprise"
        title="Built for security reviews and procurement"
        description="Custom terms, dedicated support and a rollout plan that fits your organisation."
        features={["Single sign-on and SCIM", "Audit log and role-based access", "99.99% uptime SLA", "Dedicated success manager"]}
        trust={["SOC 2 Type II", "GDPR", "ISO 27001"]}
        contact={{ email: "sales@example.com", phone: "+1 555 010 0199" }}
        onSubmit={wait}
      />
      <PricingEnterprise
        title="Talk to our team"
        description="A short version with no extras."
        submitLabel="Request a call"
        onSubmit={wait}
      />
    </div>
  );
}
