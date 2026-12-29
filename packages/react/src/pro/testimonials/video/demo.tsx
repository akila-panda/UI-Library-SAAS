import { TestimonialsVideo, type VideoTestimonial } from "./index";

// Placeholder artwork for the demo only. Replace with your own thumbnails and clips.
const poster = (a: string, b: string) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/><circle cx="320" cy="150" r="52" fill="white" fill-opacity=".35"/><rect x="220" y="225" width="200" height="70" rx="35" fill="white" fill-opacity=".3"/></svg>`,
  );

const clip = { src: "/media/testimonial.mp4", type: "video/mp4" };

const items: VideoTestimonial[] = [
  { id: "amara", name: "Amara Okafor", role: "Head of Design", company: "Northwind", quote: "We shipped our new onboarding in a week instead of a quarter.", poster: poster("oklch(0.6 0.2 293)", "oklch(0.62 0.17 250)"), video: clip, duration: "1:24" },
  { id: "diego", name: "Diego Marín", role: "CTO", company: "Acme", quote: "The motion feels considered, and accessibility came built in.", poster: poster("oklch(0.62 0.17 250)", "oklch(0.7 0.14 190)"), video: clip, duration: "0:58" },
  { id: "hana", name: "Hana Sato", role: "Product Lead", company: "Globex", quote: "Our designers and engineers finally work from the same pieces.", poster: poster("oklch(0.62 0.2 330)", "oklch(0.6 0.2 293)"), video: clip, duration: "2:03" },
];

export default function TestimonialsVideoDemo() {
  return (
    <div className="divide-y divide-border">
      <TestimonialsVideo title="Teams ship faster with us" description="Hear it from the people who use it every day." items={items} />
      <TestimonialsVideo layout="featured" title="One story, in depth" items={items} />
    </div>
  );
}
