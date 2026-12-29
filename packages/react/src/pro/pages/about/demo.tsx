"use client";

import { AboutPage } from "./index";

const icon = (d: string) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

/** Fictional example content: replace with your own story. */
export default function AboutPageDemo() {
  return (
    <AboutPage
      eyebrow="About us"
      title="We build tools that make teams calmer"
      description="We started with a simple belief: software should help people finish their work, not add to it."
      stats={[
        { value: "2019", label: "Founded" },
        { value: "48", label: "People in 14 countries" },
        { value: "12k", label: "Teams using the product" },
        { value: "4.8/5", label: "Average customer rating" },
      ]}
      mission={{ title: "Our mission", body: "To give every team a clear view of their work and the time to do it well. We measure ourselves by the hours our customers get back." }}
      values={[
        { title: "Clarity first", description: "If it is not obvious, we keep working on it.", icon: icon("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z") },
        { title: "Care in the details", description: "Small things add up to a product people trust.", icon: icon("M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z") },
        { title: "Share what we learn", description: "We write things down and publish what we can.", icon: icon("M4 5h16v11H8l-4 4V5Z") },
      ]}
      milestones={[
        { year: "2019", title: "First prototype", description: "Three founders, one shared office and a very rough demo." },
        { year: "2021", title: "Public launch", description: "The first 1,000 teams signed up in six weeks." },
        { year: "2024", title: "Opened to teams worldwide", description: "Localised into 12 languages, with support across time zones." },
        { year: "2026", title: "Shared workspaces", description: "Our biggest release yet, built with customer feedback." },
      ]}
      team={[
        { name: "Maya Chen", role: "Co-founder, CEO" },
        { name: "Daniel Okoye", role: "Co-founder, CTO" },
        { name: "Priya Nair", role: "Head of Design" },
        { name: "Lena Fischer", role: "Head of Customer Success" },
      ]}
      cta={{ title: "Want to build with us?", description: "We are hiring across engineering, design and support.", action: { label: "See open roles", href: "#" } }}
    />
  );
}
