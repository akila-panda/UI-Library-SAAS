import { FlipWords } from "./index";

export default function FlipWordsDemo() {
  return (
    <div className="flex flex-col items-center gap-8 p-12 text-center">
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">
        Build <FlipWords words={["fast", "accessible", "beautiful"]} highlightClassName="text-primary" /> interfaces
      </h1>
      <p className="text-2xl text-muted-foreground">
        Ship <FlipWords words={["landing pages", "dashboards", "apps"]} animation="blur" interval={3000} /> today
      </p>
    </div>
  );
}
