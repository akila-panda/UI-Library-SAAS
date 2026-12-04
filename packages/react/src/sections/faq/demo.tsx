import { Faq, type FaqItem } from "./index";

const items: FaqItem[] = [
  { question: "How do I install a component?", answer: "Run the shadcn CLI with the component's registry URL. The source is copied into your project, so you can edit it freely." },
  { question: "Does it work with my existing theme?", answer: "Yes. Components use the standard shadcn colour variables, so they follow your theme in light and dark mode without any extra props." },
  { question: "Is motion accessible?", answer: "Every component respects the reduced-motion setting. Movement and loops stop, final values are shown and at most a short fade remains." },
  { question: "Do you support right-to-left languages?", answer: "Yes. Layouts use logical properties and directional motion flips with the page direction." },
  { question: "Can I use it in commercial projects?", answer: "Free components are open source. Pro blocks need a licence key, which covers unlimited projects for your seat." },
  { question: "How do I get help?", answer: "Open a discussion in the repository or email support. Pro customers get a reply within one business day." },
];

export default function FaqDemo() {
  return (
    <div className="space-y-16">
      <Faq
        title="Frequently asked questions"
        description="Short answers to the things people ask before they start."
        items={items}
      />
      <Faq
        variant="two-column"
        type="multiple"
        defaultOpen={["faq-0", "faq-2"]}
        title="Still curious?"
        description="Open as many answers as you like."
        aside={
          <a
            href="mailto:support@example.com"
            className="w-fit rounded-sm text-sm font-medium text-ring underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Contact support
          </a>
        }
        items={items}
      />
    </div>
  );
}
