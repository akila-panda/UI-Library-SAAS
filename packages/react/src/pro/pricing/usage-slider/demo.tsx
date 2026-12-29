import { PricingUsageSlider } from "./index";

const stops = [10_000, 50_000, 100_000, 500_000, 1_000_000, 5_000_000];

export default function PricingUsageSliderDemo() {
  return (
    <div className="divide-y divide-border">
      <PricingUsageSlider
        title="Pay for what you use"
        description="Slide to your expected monthly volume. Every plan includes all features."
        stops={stops}
        defaultValue={2}
        tiers={[
          { upTo: 10_000, price: 0 },
          { upTo: 50_000, price: 19 },
          { upTo: 100_000, price: 39 },
          { upTo: 500_000, price: 149 },
          { upTo: 1_000_000, price: 249 },
          { upTo: 5_000_000, price: null },
        ]}
        features={["All components and sections", "Email support", "99.9% uptime"]}
        cta={{ label: "Start free trial", href: "/start" }}
        customCta={{ label: "Talk to sales", href: "/contact" }}
        note="Prices in USD. Overage is billed at the next tier."
      />
      <PricingUsageSlider
        title="Simple API pricing"
        unit="calls"
        stops={[1_000, 5_000, 25_000, 100_000]}
        defaultValue={1}
        tiers={[
          { upTo: 1_000, price: 0 },
          { upTo: 5_000, price: 9 },
          { upTo: 25_000, price: 29 },
          { upTo: 100_000, price: 79 },
        ]}
        showUnitCost={false}
        cta={{ label: "Get an API key", href: "/keys" }}
      />
    </div>
  );
}
