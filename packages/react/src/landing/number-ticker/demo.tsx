"use client";

import * as React from "react";
import { NumberTicker } from "./index";

const label = "mt-1 text-sm text-muted-foreground";

export default function NumberTickerDemo() {
  const [orders, setOrders] = React.useState(1280);
  const [balance, setBalance] = React.useState(420);
  return (
    <div className="flex flex-col items-center gap-10 p-12 text-center">
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-3">
        <div>
          <NumberTicker value={12480} prefix="$" locale="en-US" className="text-4xl font-semibold text-foreground" />
          <p className={label}>Monthly revenue</p>
        </div>
        <div>
          <NumberTicker value={99.98} decimals={2} suffix="%" locale="en-US" className="text-4xl font-semibold text-primary" />
          <p className={label}>Uptime</p>
        </div>
        <div>
          <NumberTicker value={2500000} from={2000000} duration={3} locale="en-US" format={{ notation: "compact", maximumFractionDigits: 1 }} className="text-4xl font-semibold text-foreground" />
          <p className={label}>Requests served</p>
        </div>
      </div>
      <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2">
        <div>
          <NumberTicker value={orders} variant="odometer" flash locale="en-US" className="text-4xl font-semibold text-foreground" />
          <p className={label}>Orders</p>
        </div>
        <div>
          <NumberTicker value={balance} flash locale="en-US" format={{ style: "currency", currency: "USD", maximumFractionDigits: 0, minimumFractionDigits: 0 }} className="text-4xl font-semibold text-foreground" />
          <p className={label}>Balance</p>
        </div>
      </div>
      <button
        type="button"
        className="rounded-lg border border-border px-4 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        onClick={() => {
          setOrders((n) => n + 137);
          setBalance((n) => n - 315);
        }}
      >
        Update metrics
      </button>
    </div>
  );
}
