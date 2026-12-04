import * as React from "react";
import { FloatingNavbar, navbarAnchor } from "./index";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

const sections = [
  { id: "nb-features", label: "Features", icon: "M12 3l2.5 6 6.5.5-5 4.3 1.6 6.4L12 16.8 6.4 20.2 8 13.8 3 9.5 9.5 9z" },
  { id: "nb-pricing", label: "Pricing", icon: "M12 3v18M16.5 7.5C15.5 6.5 14 6 12 6c-2.5 0-4 1.2-4 3s1.5 2.6 4 3 4 1.2 4 3-1.5 3-4 3c-2 0-3.5-.6-4.5-1.6" },
  { id: "nb-docs", label: "Docs", icon: "M7 3h7l5 5v13H7zM14 3v5h5" },
  { id: "nb-changelog", label: "Changelog", icon: "M12 7v5l3 2M21 12a9 9 0 1 1-3-6.7" },
  { id: "nb-blog", label: "Blog", icon: "M5 5h14M5 10h14M5 15h9" },
  { id: "nb-support", label: "Support", icon: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 17h.01" },
];

const items = sections.map((s) => ({ label: s.label, href: `#${s.id}`, icon: <Icon d={s.icon} /> }));

export default function FloatingNavbarDemo() {
  return (
    <div>
      {/* Pill: sliding active pill, scroll-spy, compact + glass after scrolling, mobile sheet. */}
      <FloatingNavbar
        items={items.slice(0, 4)}
        logo={<span className="text-sm font-semibold tracking-tight">Acme</span>}
        cta={
          <a href="#nb-support" className="inline-flex h-8 items-center rounded-full bg-primary px-3.5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Get started
          </a>
        }
      />
      {/* Dock: icon bar, magnifies on fine pointers, labels on focus; the extra items collapse into More. */}
      <FloatingNavbar variant="dock" position="bottom" aria-label="Dock" items={items} maxInline={5} hideOnScroll={false} />

      <div className="mx-auto max-w-xl px-6 pt-40 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Scroll down, then back up</h2>
        <p className="mt-2 text-muted-foreground">The bar tucks away while you read, returns the moment you scroll up, and follows the section you are in.</p>
      </div>
      {sections.map((s) => (
        <section key={s.id} id={s.id} className={`${navbarAnchor} mx-auto flex min-h-[70vh] max-w-xl flex-col justify-center px-6`}>
          <h3 className="text-lg font-semibold tracking-tight">{s.label}</h3>
          <p className="mt-2 text-muted-foreground">Anchors land below the bar, so this heading is never covered.</p>
        </section>
      ))}
    </div>
  );
}
