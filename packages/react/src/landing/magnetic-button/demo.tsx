import { MagneticButton } from "./index";

export default function MagneticButtonDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6 p-12">
      <MagneticButton>Get started</MagneticButton>
      <MagneticButton variant="outline">Outline</MagneticButton>
      <MagneticButton variant="ghost" size="lg">Ghost</MagneticButton>
    </div>
  );
}
