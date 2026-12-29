import { PricingSeatCalculator } from "./index";

const plans = [
  {
    id: "pro",
    name: "Pro",
    description: "Everything to ship product.",
    price: { monthly: 12, yearly: 10 },
    maxSeats: 50,
    features: ["Unlimited projects", "Priority support", "Private registry"],
  },
  {
    id: "business",
    name: "Business",
    description: "Controls for larger teams.",
    price: { monthly: 24, yearly: 20 },
    minSeats: 5,
    maxSeats: 200,
    features: ["Everything in Pro", "SSO and audit log", "Onboarding call"],
  },
];

export default function PricingSeatCalculatorDemo() {
  return (
    <div className="divide-y divide-border">
      <PricingSeatCalculator
        title="Price it for your team"
        description="Pick a plan, set your seat count and see the total."
        plans={plans}
        volumeDiscounts={[
          { from: 10, percent: 10 },
          { from: 25, percent: 15 },
        ]}
        defaultSeats={12}
        checkoutLabel="Continue to checkout"
        onCheckout={(s) => console.log(s)}
        note="Prices in USD. Volume discounts apply automatically."
      />
      <PricingSeatCalculator
        title="One plan, any team size"
        plans={[plans[0]]}
        defaultBilling="monthly"
        defaultSeats={3}
      />
    </div>
  );
}
