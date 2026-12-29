import { FaqCategorised, type FaqCategory } from "./index";

const categories: FaqCategory[] = [
  {
    id: "general",
    label: "General",
    items: [
      { question: "What is included in the library?", answer: "Landing components, dashboard components, full sections and page templates, all animated and accessible." },
      { question: "Is it open source?", answer: "The free components are MIT licensed. Pro blocks and templates are sold under a commercial licence." },
      { question: "How often is it updated?", answer: "New components and fixes ship every few weeks. Breaking changes are called out in the changelog." },
    ],
  },
  {
    id: "billing",
    label: "Billing",
    items: [
      { question: "Which payment methods do you accept?", answer: "All major credit and debit cards. Invoices are available for annual plans." },
      { question: "Can I get a refund?", answer: "Yes, within 14 days of purchase if the product is not what you expected." },
      { question: "Do you offer team licences?", answer: "Team licences cover every developer in your company and include priority support." },
    ],
  },
  {
    id: "technical",
    label: "Technical",
    items: [
      { question: "Does it support server components?", answer: "Static sections render on the server. Interactive pieces are small client components." },
      { question: "How is accessibility handled?", answer: "Keyboard support, focus management and ARIA patterns are built in and covered by automated tests." },
      { question: "What about reduced motion?", answer: "Every animation has a reduced-motion fallback: no travel, no loops, just a short fade." },
      { question: "Can I use another animation library?", answer: "You can, but components use motion and shared tokens so everything feels consistent." },
    ],
  },
];

export default function FaqCategorisedDemo() {
  return (
    <FaqCategorised
      title="Questions, sorted"
      description="Pick a topic to see its answers."
      categories={categories}
      allLabel="All"
    />
  );
}
