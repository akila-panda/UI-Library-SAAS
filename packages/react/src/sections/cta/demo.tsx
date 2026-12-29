import { Cta } from "./index";

export default function CtaDemo() {
  return (
    <div className="flex flex-col gap-10">
      <Cta
        variant="banner"
        background="wavy"
        eyebrow="Free for 14 days"
        title="Ship your next release with confidence"
        description="Set up in minutes. No credit card required."
        primaryAction={{ label: "Start free trial", href: "#start" }}
        secondaryAction={{ label: "Talk to sales", href: "#sales" }}
      />
      <div className="px-6">
        <Cta
          variant="card"
          background="dots"
          title="Ready when you are"
          description="Join thousands of teams that plan, build and launch in one place."
          primaryAction={{ label: "Get started", href: "#start" }}
          secondaryAction={{ label: "See pricing", href: "#pricing" }}
        />
      </div>
    </div>
  );
}
