"use client";

import * as React from "react";
import { FooterMega, type FooterColumn } from "./index";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const columns: FooterColumn[] = [
  { title: "Product", links: [{ label: "Components", href: "#components" }, { label: "Templates", href: "#templates", badge: "New" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }, { label: "Roadmap", href: "#roadmap" }] },
  { title: "Resources", links: [{ label: "Documentation", href: "#docs" }, { label: "Guides", href: "#guides" }, { label: "Blog", href: "#blog" }, { label: "Community", href: "#community", external: true }, { label: "Support", href: "#support" }] },
  { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers", badge: "Hiring" }, { label: "Customers", href: "#customers" }, { label: "Contact", href: "#contact" }] },
  { title: "Developers", links: [{ label: "API reference", href: "#api" }, { label: "CLI", href: "#cli" }, { label: "Status", href: "#status" }, { label: "GitHub", href: "https://github.com", external: true }] },
];

const Dot = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
);

export default function FooterMegaDemo() {
  const [locale, setLocale] = React.useState("en");
  return (
    <FooterMega
      logo={<span className="text-lg font-semibold tracking-tight">ui-library</span>}
      description="Animated React components for apps, dashboards and landing pages."
      columns={columns}
      socials={[
        { label: "GitHub", href: "https://github.com", icon: <Dot d="m8 8-4 4 4 4M16 8l4 4-4 4" /> },
        { label: "X", href: "https://x.com", icon: <Dot d="m5 5 14 14M19 5 5 19" /> },
        { label: "Email", href: "mailto:hello@example.com", icon: <Dot d="M3 7h18v10H3zM3 7l9 6 9-6" /> },
      ]}
      newsletter={{
        title: "Stay in the loop",
        description: "Release notes and new components, once a month.",
        placeholder: "you@example.com",
        submitLabel: "Subscribe",
        successMessage: "Thanks! Check your inbox to confirm.",
        onSubscribe: async (email) => {
          await wait(700);
          if (email.startsWith("fail")) throw new Error("We couldn\u2019t subscribe that address.");
        },
      }}
      status={{ label: "All systems operational", href: "#status", tone: "ok" }}
      locale={{
        label: "Language",
        value: locale,
        onChange: setLocale,
        options: [{ label: "English", value: "en" }, { label: "Español", value: "es" }, { label: "Deutsch", value: "de" }, { label: "日本語", value: "ja" }],
      }}
      legal={[{ label: "Terms", href: "#terms" }, { label: "Privacy", href: "#privacy" }, { label: "Cookies", href: "#cookies" }]}
      copyright={`\u00a9 ${new Date().getFullYear()} ui-library. All rights reserved.`}
    />
  );
}
