import { Team, type TeamMember } from "./index";

const Globe = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
  </svg>
);
const Mail = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
);

const socials = (slug: string) => [
  { label: "Website", href: `https://example.com/${slug}`, icon: <Globe /> },
  { label: "Email", href: `mailto:${slug}@example.com`, icon: <Mail /> },
];

const members: TeamMember[] = [
  { name: "Amara Okafor", role: "Co-founder, CEO", bio: "Ten years building design systems.", socials: socials("amara") },
  { name: "Diego Marín", role: "Co-founder, CTO", bio: "Performance and accessibility nerd.", socials: socials("diego") },
  { name: "Hana Sato", role: "Head of Design", bio: "Turns motion into meaning.", socials: socials("hana") },
  { name: "Lena Fischer", role: "Staff Engineer", bio: "Keeps the build fast and the types strict.", socials: socials("lena") },
  { name: "Priya Nair", role: "Developer Advocate", bio: "Writes the docs people actually read.", socials: socials("priya") },
  { name: "Tomás Rivera", role: "Product Engineer", bio: "Ships the details nobody notices.", socials: socials("tomas") },
  { name: "Ife Adeyemi", role: "Support Lead", bio: "First to answer, last to give up.", socials: socials("ife") },
  { name: "Kenji Mori", role: "Motion Designer", bio: "Springs, easings and calm.", socials: socials("kenji") },
];

export default function TeamDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Team
        title="Meet the team"
        description="A small group obsessed with interfaces that feel calm, precise and fast."
        members={members}
      />
      <Team
        variant="carousel"
        title="The people behind it"
        description="Hover a card to pause and reveal links."
        members={members}
        marqueeProps={{ speed: 50 }}
      />
    </div>
  );
}
