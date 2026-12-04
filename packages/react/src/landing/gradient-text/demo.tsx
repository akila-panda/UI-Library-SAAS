import { GradientText } from "./index";

export default function GradientTextDemo() {
  return (
    <div className="flex flex-col items-center gap-6 p-12 text-center">
      <GradientText as="h1" className="text-5xl font-semibold tracking-tight">
        Build faster, ship calmer
      </GradientText>
      <GradientText as="p" animate={false} className="text-xl font-medium">
        A static gradient
      </GradientText>
      <GradientText speed={4} colors={["var(--chart-2)", "var(--chart-3)", "var(--chart-1)"]} className="text-3xl font-semibold">
        Fast and cool
      </GradientText>
    </div>
  );
}
