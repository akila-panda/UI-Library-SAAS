import { Magnetic, MagneticButton } from "./index";

export default function MagneticButtonDemo() {
  return (
    <div className="flex flex-col items-center gap-10 p-12">
      <div className="flex flex-wrap items-center justify-center gap-6">
        <MagneticButton>Get started</MagneticButton>
        <MagneticButton variant="outline">Outline</MagneticButton>
        <MagneticButton variant="ghost" size="lg">Ghost</MagneticButton>
        <MagneticButton loading>Save changes</MagneticButton>
      </div>
      <div className="flex w-full max-w-sm items-center justify-center rounded-[var(--radius)] border border-border p-10">
        <Magnetic actionArea="parent" intensity={0.5}>
          <a href="#changelog" className="inline-flex rounded-full border border-border bg-card px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-ring">
            Read the changelog
          </a>
        </Magnetic>
      </div>
    </div>
  );
}
