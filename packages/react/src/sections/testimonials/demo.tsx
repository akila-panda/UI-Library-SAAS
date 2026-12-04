import { Testimonials, type Testimonial } from "./index";

const testimonials: Testimonial[] = [
  { name: "Amara Okafor", role: "Design lead, Northwind", rating: 5, quote: "We replaced three internal libraries with this one. The motion feels considered, and nothing fights our own theme." },
  { name: "Daniel Perera", role: "Staff engineer, Lattice", rating: 5, quote: "Keyboard support and reduced motion worked on the first try. That alone saved us a sprint of accessibility fixes." },
  { name: "Mei Tanaka", role: "Founder, Paperplane", rating: 5, quote: "I shipped a landing page on Friday afternoon. It looked finished before I touched a single class." },
  { name: "Lucas Moreau", role: "Frontend developer, Atelier", rating: 4, quote: "Copying the source into the repo means no surprise upgrades. We edit what we need and move on." },
  { name: "Priya Raman", role: "Product engineer, Fieldnote", rating: 5, quote: "The dashboard pieces are as good as the marketing ones. Tables, toasts and dialogs all share one feel." },
  { name: "Tomás Herrera", role: "CTO, Brightside", rating: 5, quote: "Dark mode and right-to-left layouts came for free. Our Arabic launch needed no extra work." },
  { name: "Hannah Lindqvist", role: "Designer, Kiln", rating: 4, quote: "Tokens everywhere. I changed the primary colour once and every component followed." },
  { name: "Kwame Boateng", role: "Engineering manager, Orbit", rating: 5, quote: "New hires are productive on day one because every component reads the same way." },
];

export default function TestimonialsDemo() {
  return (
    <div className="space-y-16">
      <Testimonials
        title="Loved by teams that ship"
        description="What designers and engineers say after their first week."
        testimonials={testimonials}
      />
      <Testimonials
        variant="marquee"
        data-testid="testimonials-marquee"
        title="Trusted in production"
        description="Hover a row to pause it, or use the button below."
        testimonials={testimonials}
      />
    </div>
  );
}
