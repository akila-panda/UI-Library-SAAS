import { TestimonialsQuoteCarousel, type QuoteItem } from "./index";

const items: QuoteItem[] = [
  { quote: "We shipped our new onboarding in a week instead of a quarter. The motion feels considered and nothing fought us.", name: "Amara Okafor", role: "Head of Design", company: "Northwind" },
  { quote: "Accessibility was built in, which saved us an entire audit cycle before launch.", name: "Diego Marín", role: "CTO", company: "Acme" },
  { quote: "Our designers and engineers finally work from the same pieces, and it shows in the product.", name: "Hana Sato", role: "Product Lead", company: "Globex" },
  { quote: "The dashboard components handle real data without falling over. That alone was worth it.", name: "Lena Fischer", role: "Engineering Manager", company: "Initech" },
];

export default function TestimonialsQuoteCarouselDemo() {
  return (
    <div className="divide-y divide-border">
      <TestimonialsQuoteCarousel title="What customers say" items={items} />
      <TestimonialsQuoteCarousel title="Auto-advancing" items={items} autoPlay interval={6} defaultIndex={1} />
    </div>
  );
}
