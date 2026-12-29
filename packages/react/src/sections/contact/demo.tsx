import { ContactForm } from "./index";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const info = [
  { label: "Email", value: "hello@example.com", href: "mailto:hello@example.com", icon: icon("M4 6h16v12H4zM4 7l8 6 8-6") },
  { label: "Phone", value: "+94 11 234 5678", href: "tel:+94112345678", icon: icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z") },
  { label: "Office", value: "12 Galle Road, Colombo 03", icon: icon("M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z") },
];

const send = async () => {
  await new Promise((r) => setTimeout(r, 800));
};

export default function ContactDemo() {
  return (
    <div className="divide-y divide-border">
      <ContactForm
        title="Let’s talk"
        description="Tell us about your project and we will reply within one business day."
        topics={["Sales", "Support", "Partnerships"]}
        info={info}
        onSubmit={send}
      />
      <ContactForm
        variant="map"
        title="Visit us"
        description="Drop in, or send a note first."
        info={info.slice(0, 2)}
        address={<><strong className="font-medium">Studio</strong><br />12 Galle Road, Colombo 03</>}
        onSubmit={send}
      />
    </div>
  );
}
