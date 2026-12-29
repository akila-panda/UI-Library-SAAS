"use client";

import * as React from "react";
import { Footer, type FooterColumn, type FooterSocial } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const columns: FooterColumn[] = [
  { title: "Product", links: [{ label: "Features", href: "#features" }, { label: "Pricing", href: "#pricing" }, { label: "Changelog", href: "#changelog" }] },
  { title: "Company", links: [{ label: "About", href: "#about" }, { label: "Careers", href: "#careers" }, { label: "Contact", href: "#contact" }] },
  { title: "Resources", links: [{ label: "Docs", href: "#docs" }, { label: "Guides", href: "#guides" }, { label: "Status", href: "#status" }] },
];
const socials: FooterSocial[] = [
  { label: "Community chat", href: "#chat", icon: icon("M4 5h16v11H9l-5 4z") },
  { label: "Email us", href: "#mail", icon: icon("M4 6h16v12H4zM4 9l8 5 8-5") },
  { label: "RSS feed", href: "#rss", icon: icon("M5 19a1 1 0 1 0 0-.01M5 12a7 7 0 0 1 7 7M5 5a14 14 0 0 1 14 14") },
];
const locales = [{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "ar", label: "العربية" }];
const legalLinks = [{ label: "Privacy", href: "#privacy" }, { label: "Terms", href: "#terms" }];

export default function FooterDemo() {
  const [locale, setLocale] = React.useState("en");
  const subscribe = (email: string) => new Promise<void>((resolve) => setTimeout(resolve, 600));
  return (
    <div className="flex flex-col gap-10">
      <Footer
        brand="Acme"
        description="Plan, build and launch in one place."
        columns={columns}
        socials={socials}
        newsletter={{ title: "Product updates", description: "One email a month. No spam.", onSubmit: subscribe }}
        locales={locales}
        locale={locale}
        onLocaleChange={setLocale}
        legal="© 2026 Acme, Inc."
        legalLinks={legalLinks}
      />
      <Footer variant="minimal" brand="Acme" columns={columns.slice(0, 1)} socials={socials} locales={locales} legal="© 2026 Acme, Inc." />
    </div>
  );
}
