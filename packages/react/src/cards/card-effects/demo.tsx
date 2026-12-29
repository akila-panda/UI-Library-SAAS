"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CardStack, ExpandableCard, FeatureCard, FlipCard, HoloCard, PaymentCard, PricingCard, RevealCard } from "./index";

const SUGGESTIONS = ["Summarise this week's tickets", "Draft a release note", "Find churn risks", "Plan Q3 roadmap"];

function Cell({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 ${wide ? "md:col-span-2" : ""}`}>
      {children}
      <span className="font-mono text-[11px] tracking-wider text-muted-foreground uppercase">{label}</span>
    </div>
  );
}

export default function CardEffectsDemo() {
  const [period, setPeriod] = React.useState<"monthly" | "yearly">("monthly");
  return (
    <div className="grid w-full grid-cols-1 gap-6 p-6 md:grid-cols-2 xl:grid-cols-3">
      <Cell label="Holo tilt + foil + depth">
        <HoloCard foil className="min-h-44">
          <span data-depth="2" className="block text-2xl font-semibold">Founders pass</span>
          <span data-depth="1" className="mt-2 block text-sm text-muted-foreground">Edition 01 · #0042</span>
        </HoloCard>
      </Cell>
      <Cell label="Flip (click)">
        <FlipCard className="h-44" front={<div className="flex h-full flex-col justify-between"><span className="text-sm text-muted-foreground">Question</span><span className="text-lg font-semibold">What ships in v2?</span></div>} back={<div className="flex h-full flex-col justify-between"><span className="text-sm text-muted-foreground">Answer</span><span className="text-lg font-semibold">Tokens v2, tempo and 30 new effects.</span></div>} />
      </Cell>
      <Cell label="Payment card (tilt + flip)">
        <PaymentCard holder="A. Morgan" last4="4242" expiry="08/29" brand="ACME" back={<div className="flex h-full flex-col justify-end gap-1"><span className="text-xs opacity-80">Monthly limit</span><span className="text-2xl font-semibold">$5,000</span><span className="text-xs opacity-80">$1,240 spent</span></div>} />
      </Cell>
      <Cell label="Expandable (shared layout)">
        <ExpandableCard
          media={<div className="h-28 bg-[linear-gradient(135deg,var(--chart-1),var(--primary))]" />}
          summary={<><h3 className="font-semibold">Incident review</h3><p className="text-sm text-muted-foreground">Checkout latency spike · 14 min</p></>}
          details={<p className="text-sm">p95 rose to 820 ms after a cache eviction storm. Mitigated by warming the edge cache and raising TTLs. Follow-ups: alert on eviction rate and add a canary region.</p>}
        />
      </Cell>
      <Cell label="Reveal (hover / focus)">
        <RevealCard cover={<><h3 className="text-lg font-semibold">Analytics</h3><p className="text-sm text-muted-foreground">Every metric, live.</p></>} reveal={<><p className="text-sm font-medium">Hover to reveal</p><p className="mt-2 text-sm text-muted-foreground">Funnels, cohorts and retention in one view, updated every second.</p><a href="#analytics" className="mt-3 inline-block text-sm text-primary underline">Learn more</a></>} />
      </Cell>
      <Cell label="Card stack (drag or arrows)">
        <CardStack items={SUGGESTIONS} render={(s) => <div className="flex h-full flex-col justify-between"><span className="text-xs text-muted-foreground">Suggested</span><span className="text-lg font-semibold">{s}</span></div>} />
      </Cell>
      <Cell label="Pricing (shared period toggle)" wide>
        <div className="flex justify-center">
          <div className="inline-flex rounded-lg bg-muted p-0.5 text-xs" role="radiogroup" aria-label="Billing period">
            {(["monthly", "yearly"] as const).map((p) => (
              <button key={p} type="button" role="radio" aria-checked={period === p} onClick={() => setPeriod(p)} className="rounded-md px-3 py-1 capitalize text-muted-foreground aria-checked:bg-background aria-checked:text-foreground aria-checked:shadow-sm">
                {p}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <PricingCard name="Pro" monthly={29} yearly={290} period={period} features={["All components", "Figma kit", "Email support"]} cta={<button type="button" className="h-9 w-full rounded-lg border border-border text-sm">Choose Pro</button>} />
          <PricingCard name="Team" monthly={79} yearly={790} period={period} featured description="For product teams" features={["Everything in Pro", "Pro blocks + templates", "Priority support", "Seats for 10"]} cta={<button type="button" className="h-9 w-full rounded-lg bg-primary text-sm text-primary-foreground">Choose Team</button>} />
        </div>
      </Cell>
      <Cell label="Feature (illustration on hover)">
        <FeatureCard
          tabIndex={0}
          title="Realtime sync"
          description="Changes reach every client in under 50 ms."
          illustration={(active) => (
            <div className="flex gap-2">
              {[0, 1, 2].map((i) => (
                <motion.span key={i} className="size-3 rounded-full bg-primary" animate={active ? { y: [0, -10, 0] } : { y: 0 }} transition={{ duration: 0.6, repeat: active ? Infinity : 0, delay: i * 0.12 }} />
              ))}
            </div>
          )}
        />
      </Cell>
    </div>
  );
}
