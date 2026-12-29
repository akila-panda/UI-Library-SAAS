import { SocialPostWall, type SocialPost } from "./index";

const media = (
  <div aria-hidden="true" className="grid aspect-video place-items-center rounded-lg border border-border bg-gradient-to-br from-primary/20 via-chart-2/15 to-chart-3/20 text-primary">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className="size-8">
      <path d="M4 18V9m6 9V5m6 13v-6m4 6H2" />
    </svg>
  </div>
);

const posts: SocialPost[] = [
  { id: "1", source: "Chirp", author: { name: "Maya Khan", handle: "mayak", verified: true }, content: "Moved our whole release process over last week. Deploys went from a 40 minute ritual to a single click. Wish we had done it a year ago.", date: "2026-11-18", href: "#p1", likes: 1240, replies: 86, shares: 212 },
  { id: "2", source: "Postcard", author: { name: "Daniel Ortiz", handle: "dortiz" }, content: "Honest review after 3 months: the dashboards are fast, the docs are clear, and support answered in under an hour. Rare combination.", date: "2026-11-14", href: "#p2", likes: 532, replies: 31 },
  { id: "3", source: "Murmur", author: { name: "Priya Nair", handle: "priya", verified: true }, content: "Our design team finally stopped asking for screenshots. Everything is in one place now.", date: "2026-11-12", likes: 318, shares: 40 },
  { id: "4", source: "Chirp", author: { name: "Tom Becker", handle: "tbecker" }, content: "Shipped the new onboarding flow in two days instead of two sprints. The components just work, keyboard and screen reader included.", date: "2026-11-09", media, likes: 2210, replies: 140, shares: 330 },
  { id: "5", source: "Postcard", author: { name: "Aiko Sato", handle: "aiko" }, content: "If you care about accessibility and motion that respects reduced-motion settings, this is the first kit I have not had to patch.", date: "2026-11-05", likes: 904, replies: 58, shares: 121 },
  { id: "6", source: "Murmur", author: { name: "Lena Fischer", handle: "lenaf" }, content: "Switched from three separate tools. Billing is simpler, onboarding is faster, and the team actually enjoys the product.", date: "2026-11-02", likes: 187, replies: 12 },
  { id: "7", source: "Chirp", author: { name: "Omar Haddad", handle: "omarh", verified: true }, content: "Right-to-left support was the deciding factor for us. It is rare to see it handled this well from day one.", date: "2026-10-29", likes: 760, replies: 44, shares: 98 },
  { id: "8", source: "Postcard", author: { name: "Sofia Alves", handle: "sofia" }, content: "Quick shout-out to the team: you fixed my bug report before I finished my coffee.", date: "2026-10-25", likes: 143, replies: 9 },
  { id: "9", source: "Murmur", author: { name: "Jack Moreau", handle: "jackm" }, content: "We run it on low-end Android devices and it is still smooth. No jank, no layout shift.", date: "2026-10-21", likes: 421, shares: 66 },
  { id: "10", source: "Chirp", author: { name: "Nora Lindqvist", handle: "noral" }, content: "Dark mode that is actually dark-mode designed, not just inverted. Small thing, big difference.", date: "2026-10-18", likes: 1320, replies: 71, shares: 154 },
  { id: "11", source: "Postcard", author: { name: "Ravi Menon", handle: "ravim", verified: true }, content: "Rolled it out to 400 people. Zero training sessions needed.", date: "2026-10-14", likes: 688, replies: 37 },
  { id: "12", source: "Murmur", author: { name: "Eva Novak", handle: "evan" }, content: "The changelog is the best I have seen: short, honest, and it tells you what to do next.", date: "2026-10-10", likes: 256, replies: 14, shares: 29 },
];

export default function SocialPostWallDemo() {
  return (
    <SocialPostWall
      title="Loved by teams who ship"
      description="Real words from people using it every day."
      posts={posts}
      initialCount={6}
    />
  );
}
