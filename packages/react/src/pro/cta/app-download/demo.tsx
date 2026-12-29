import { CtaAppDownload } from "./index";

// Stand-in QR for the demo only. Generate a real one for your store link.
const qr = (
  <svg viewBox="0 0 21 21" className="size-full" shapeRendering="crispEdges" aria-hidden="true">
    {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
      <g key={`${x}${y}`} fill="currentColor">
        <path d={`M${x} ${y}h7v7h-7z`} />
        <path d={`M${x + 1} ${y + 1}h5v5h-5z`} className="fill-background" />
        <path d={`M${x + 2} ${y + 2}h3v3h-3z`} />
      </g>
    ))}
    {[9, 11, 13, 15, 17].flatMap((x) => [8, 10, 12, 16, 18].map((y) => ((x * y) % 3 ? <rect key={`${x}-${y}`} x={x} y={y} width="2" height="2" fill="currentColor" /> : null)))}
  </svg>
);

export default function CtaAppDownloadDemo() {
  return (
    <div className="divide-y divide-border">
      <CtaAppDownload
        eyebrow="Now on mobile"
        title="Take your whole workspace with you"
        description="The same fast experience on your phone, with offline mode and instant sync."
        stores={[
          { name: "App Store", href: "https://example.com/ios" },
          { name: "Google Play", prefix: "Get it on", href: "https://example.com/android" },
        ]}
        qr={{ node: qr, caption: "Scan with your phone's camera" }}
        rating={{ value: 4.8, label: "4.8 · 12K ratings" }}
      />
      <CtaAppDownload
        reverse
        title="Download the app"
        description="Phone on the start side, a single store button and no QR code."
        stores={[{ name: "App Store", href: "https://example.com/ios" }]}
      />
    </div>
  );
}
