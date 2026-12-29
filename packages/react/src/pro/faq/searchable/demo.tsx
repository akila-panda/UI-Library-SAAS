import { FaqSearchable, type FaqItem } from "./index";

const items: FaqItem[] = [
  { question: "How do I install a component?", answer: "Run the registry command for the component you want. The source is copied into your project, so you own and can edit it.", keywords: ["add", "setup", "cli"] },
  { question: "Does it work with Tailwind CSS v4?", answer: "Yes. Everything is built on Tailwind v4 and the shadcn semantic colour tokens, so it follows your theme automatically." },
  { question: "Can I turn animations off?", answer: "Animations respect the system reduced-motion setting. Travel and springs are removed and replaced by short fades.", keywords: ["accessibility", "motion"] },
  { question: "Is there a dark mode?", answer: "Dark mode comes from your theme tokens. Nothing is hard-coded, so switching themes just works." },
  { question: "Which frameworks are supported?", answer: "React 19 with any bundler. Components that use state are marked \"use client\" for Next.js." },
  { question: "How do I customise colours?", answer: "Change the CSS variables in your theme. Components only use semantic tokens such as primary, muted and border." },
  { question: "Can I use it commercially?", answer: "Yes. Free components are MIT licensed. Pro blocks come with a commercial licence for unlimited projects." },
  { question: "Where do I get support?", answer: "Open an issue on the repository or email the team. Pro customers get priority replies within one business day." },
];

export default function FaqSearchableDemo() {
  return (
    <FaqSearchable
      title="Frequently asked questions"
      description="Search the answers or browse them all."
      items={items}
      defaultOpen="faq-0"
    />
  );
}
