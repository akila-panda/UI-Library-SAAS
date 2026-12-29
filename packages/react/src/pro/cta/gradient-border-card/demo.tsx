import { CtaGradientBorderCard } from "./index";

export default function CtaGradientBorderCardDemo() {
  return (
    <div className="space-y-8">
      <CtaGradientBorderCard
        data-testid="cta-hover"
        eyebrow="Start today"
        title="Ship your next page before lunch"
        description="Copy the source, pass in your content and publish. Every section is accessible, themed and fast out of the box."
        primary={{ label: "Get started free", href: "#start" }}
        secondary={{ label: "View components", href: "#components" }}
        footnote="No credit card needed."
      />
      <CtaGradientBorderCard
        data-testid="cta-loop"
        animation="loop"
        thickness="thin"
        speed={10}
        title="Join 4,000 teams building faster"
        description="The gradient keeps turning. Use the Pause button, or let reduced motion turn it off."
        primary={{ label: "Create your account", href: "#signup" }}
      />
    </div>
  );
}
