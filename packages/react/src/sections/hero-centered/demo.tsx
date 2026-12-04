import { HeroCentered } from "./index";

export default function HeroCenteredDemo() {
  return (
    <div className="flex flex-col gap-16">
      <HeroCentered
        variant="aurora"
        eyebrow={<>New · Charts now stream live data</>}
        title="Build interfaces that feel"
        words={["calm", "precise", "instant", "alive"]}
        titleEnd="from the first click."
        description="Animated React components for landing pages and dashboards. Copy the source, own the code, ship in an afternoon."
        primaryAction={{ label: "Get started", href: "#get-started" }}
        secondaryAction={{ label: "Browse components", href: "#components" }}
      />

      <HeroCentered
        variant="dots"
        eyebrow="Open source · MIT"
        title="One kit for the whole product,"
        words={["marketing", "onboarding", "analytics"]}
        description="Tokens, motion and accessibility are handled once, so every screen behaves the same."
        primaryAction={{ label: "Start free", href: "#start" }}
        secondaryAction={{ label: "Read the docs", href: "#docs" }}
      />
    </div>
  );
}
