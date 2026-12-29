import { HeroWaitlist } from "./index";

const people = ["Amara Okafor", "Diego Marín", "Hana Sato", "Lena Fischer", "Priya Nair"].map((name) => ({ name }));
const fakeRequest = () => new Promise<void>((r) => setTimeout(r, 800));

export default function HeroWaitlistDemo() {
  return (
    <div className="divide-y divide-border">
      <HeroWaitlist
        eyebrow="Private beta · Spring 2027"
        title="Be first in line for the new workspace"
        description="Join the waitlist and get early access, founder pricing and a say in what we build."
        count={2481}
        people={people}
        note="No spam. Unsubscribe anytime."
        onSubmit={fakeRequest}
      />
      <HeroWaitlist
        title="Something calm is coming"
        description="A minimal version: just the form, no social proof."
        submitLabel="Notify me"
        successTitle="Thanks, we'll be in touch"
        onSubmit={fakeRequest}
      />
    </div>
  );
}
