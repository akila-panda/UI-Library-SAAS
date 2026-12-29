import { Waitlist } from "./index";

const join = (_email: string) => new Promise<void>((resolve) => setTimeout(resolve, 700));

export default function WaitlistDemo() {
  return (
    <div className="flex flex-col gap-8">
      <Waitlist
        title="Get early access"
        description="Join the waitlist and we'll invite you as soon as your spot opens."
        count={2481}
        footnote="No spam. Unsubscribe any time."
        onSubmit={join}
      />
      <Waitlist
        variant="page"
        className="min-h-[34rem]"
        brand="Acme"
        eyebrow="Launching soon"
        title="Something good is coming"
        description="Be among the first to try it."
        count={2481}
        buttonLabel="Notify me"
        footnote="We only email about the launch."
        onSubmit={join}
      />
    </div>
  );
}
