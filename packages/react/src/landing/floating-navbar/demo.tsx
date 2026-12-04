import { FloatingNavbar } from "./index";

const items = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
  { label: "Changelog", href: "#changelog" },
];

export default function FloatingNavbarDemo() {
  return (
    <div className="min-h-[150vh]">
      <FloatingNavbar
        items={items}
        logo={<span className="text-sm font-semibold tracking-tight">Acme</span>}
        cta={
          <a href="#start" className="inline-flex h-8 items-center rounded-full bg-primary px-3.5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
            Get started
          </a>
        }
      />
      <div className="mx-auto max-w-xl px-6 pt-40 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Scroll down, then back up</h2>
        <p className="mt-2 text-muted-foreground">The navbar tucks away while you read and returns the moment you scroll up.</p>
      </div>
    </div>
  );
}
