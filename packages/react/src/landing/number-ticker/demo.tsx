import { NumberTicker } from "./index";

export default function NumberTickerDemo() {
  return (
    <div className="grid grid-cols-1 gap-8 p-12 text-center sm:grid-cols-3">
      <div>
        <NumberTicker value={12480} prefix="$" locale="en-US" className="text-4xl font-semibold text-foreground" />
        <p className="mt-1 text-sm text-muted-foreground">Monthly revenue</p>
      </div>
      <div>
        <NumberTicker value={99.98} decimals={2} suffix="%" locale="en-US" className="text-4xl font-semibold text-primary" />
        <p className="mt-1 text-sm text-muted-foreground">Uptime</p>
      </div>
      <div>
        <NumberTicker value={2500000} from={2000000} duration={3} locale="en-US" className="text-4xl font-semibold text-foreground" />
        <p className="mt-1 text-sm text-muted-foreground">Requests served</p>
      </div>
    </div>
  );
}
