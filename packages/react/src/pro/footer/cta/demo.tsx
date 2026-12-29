"use client";

import { FooterCta } from "./index";

const dot = (d: string) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>;

export default function FooterCtaDemo() {
  return (
    <FooterCta
      cta={{ title: "Ship your next release with confidence", description: "Join 12,000 teams who plan, track and launch with Acme.", primary: { label: "Start free trial", href: "/signup" }, secondary: { label: "Book a demo", href: "/demo" } }}
      logo={<><span className="grid size-8 place-items-center rounded-lg bg-primary text-sm text-primary-foreground">A</span>Acme</>}
      tagline="The calm way to run product work."
      columns={[
        { title: "Product", links: [{ label: "Features", href: "/features" }, { label: "Pricing", href: "/pricing" }, { label: "Changelog", href: "/changelog" }, { label: "Integrations", href: "/integrations" }] },
        { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Careers", href: "/careers" }, { label: "Blog", href: "/blog" }, { label: "Contact", href: "/contact" }] },
        { title: "Resources", links: [{ label: "Docs", href: "/docs" }, { label: "Guides", href: "/guides" }, { label: "Community", href: "/community" }] },
        { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Security", href: "/security" }] },
      ]}
      socials={[{ label: "X", href: "https://x.com", icon: dot("M4 4l16 16M20 4 4 20") }, { label: "GitHub", href: "https://github.com", icon: dot("M9 19c-4 1-4-2-6-2m12 4v-3a3 3 0 0 0-1-2c3 0 6-2 6-5a5 5 0 0 0-1-3 5 5 0 0 0 0-3s-1 0-3 1a10 10 0 0 0-5 0C8 4 7 4 7 4a5 5 0 0 0 0 3 5 5 0 0 0-1 3c0 3 3 5 6 5a3 3 0 0 0-1 2v3") }]}
      status={{ label: "All systems operational", href: "/status" }}
      legal="© 2026 Acme, Inc. All rights reserved."
      legalLinks={[{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }]}
      wordmark="Acme"
    />
  );
}

export function FooterCtaNewsletterDemo() {
  return (
    <FooterCta
      cta={{ title: "Get product news, once a month", description: "No spam. Unsubscribe any time." }}
      onSubscribe={async (email) => { await new Promise((r) => setTimeout(r, 700)); if (email.endsWith("@example.com")) return "Please use a work email."; }}
      logo="Acme"
      columns={[{ title: "Product", links: [{ label: "Features", href: "/features" }, { label: "Pricing", href: "/pricing" }] }, { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Blog", href: "/blog" }] }]}
      legal="© 2026 Acme, Inc."
    />
  );
}
