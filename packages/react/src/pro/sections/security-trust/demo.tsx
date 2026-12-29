"use client";

import { SecurityTrust } from "./index";

const icon = (d: string) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

/** Fictional example content: replace with the facts about your own product. */
export default function SecurityTrustDemo() {
  return (
    <SecurityTrust
      eyebrow="Security"
      title="Built to keep your data yours"
      description="Security is part of how we build, not a feature we add at the end. Here is how we handle it."
      action={{ label: "Visit the trust centre", href: "#" }}
      badges={[
        { name: "SOC 2 Type II", description: "Annual independent audit", status: "certified", href: "#" },
        { name: "ISO 27001", description: "Information security management", status: "certified" },
        { name: "GDPR", description: "Data processing agreement available", status: "certified" },
        { name: "HIPAA", description: "Assessment under way", status: "in-progress" },
      ]}
      practices={[
        { title: "Encryption everywhere", description: "Data is encrypted in transit with TLS and at rest with AES-256.", icon: icon("M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z") },
        { title: "Least-privilege access", description: "Staff access is role-based, reviewed quarterly and logged.", icon: icon("M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z") },
        { title: "Continuous monitoring", description: "Automated alerts and on-call engineers watch for unusual activity.", icon: icon("M3 12h4l3-8 4 16 3-8h4") },
        { title: "Regular testing", description: "Independent penetration tests run every year, and findings are fixed on a clock.", icon: icon("M9 12l2 2 4-4M12 3l8 4v5c0 4.4-3.4 8-8 9-4.6-1-8-4.6-8-9V7l8-4Z") },
        { title: "Backups and recovery", description: "Encrypted backups run daily, and restores are rehearsed twice a year.", icon: icon("M4 4v6h6M20 20v-6h-6M20 10a8 8 0 0 0-14-3M4 14a8 8 0 0 0 14 3") },
        { title: "You control your data", description: "Export or delete your data at any time, from the product or by request.", icon: icon("M12 3v12m0 0 4-4m-4 4-4-4M5 21h14") },
      ]}
      facts={[
        { label: "Uptime, last 12 months", value: "99.98%" },
        { label: "Data regions", value: "US · EU" },
        { label: "Encryption at rest", value: "AES-256" },
        { label: "Pen tests per year", value: "1" },
      ]}
      note="Example content for the demo. Describe only what your own product actually does."
    />
  );
}
