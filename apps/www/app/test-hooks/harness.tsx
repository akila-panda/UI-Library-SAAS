"use client";

import * as React from "react";
import {
  useActive,
  useDirection,
  useFinePointer,
  usePageVisible,
  usePrefersReducedMotion,
  useResizeObserver,
  useSeededRandom,
} from "@/lib/hooks";

/** A rAF loop that only runs while `useActive` is true. It counts frames into the DOM, not React state. */
function Loop() {
  const ref = React.useRef<HTMLDivElement>(null);
  const out = React.useRef<HTMLSpanElement>(null);
  const active = useActive(ref);
  React.useEffect(() => {
    if (!active) return;
    let raf = 0;
    const tick = () => {
      if (out.current) out.current.textContent = String(Number(out.current.textContent) + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);
  return (
    <div ref={ref} className="rounded-lg border border-border p-4">
      <p>
        active: <b data-testid="active">{String(active)}</b>
      </p>
      <p>
        frames: <span data-testid="frames" ref={out}>0</span>
      </p>
    </div>
  );
}

function Probe() {
  const ref = React.useRef<HTMLDivElement>(null);
  const size = useResizeObserver(ref);
  const dir = useDirection(ref);
  const visible = usePageVisible();
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const random = useSeededRandom("hooks-test");
  const values = [0, 1, 2, 3].map((i) => random(i).toFixed(6)).join(",");
  return (
    <div ref={ref} className="w-64 rounded-lg border border-border p-4">
      <p>
        dir: <b data-testid="dir">{dir}</b>
      </p>
      <p>
        width: <b data-testid="width">{Math.round(size.width)}</b>
      </p>
      <p>
        visible: <b data-testid="visible">{String(visible)}</b>
      </p>
      <p>
        fine: <b data-testid="fine">{String(fine)}</b>
      </p>
      <p>
        reduced: <b data-testid="reduced">{String(reduced)}</b>
      </p>
      <p>
        seeded: <b data-testid="seeded">{values}</b>
      </p>
    </div>
  );
}

export function HooksHarness() {
  return (
    <main className="mx-auto flex max-w-xl flex-col gap-6 p-6 text-foreground">
      <h1 className="text-xl font-medium">Hooks test page</h1>
      <Loop />
      <div dir="rtl">
        <Probe />
      </div>
      <div aria-hidden="true" style={{ height: "300vh" }} />
      <p data-testid="bottom">End of page</p>
    </main>
  );
}
