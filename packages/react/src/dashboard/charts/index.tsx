"use client";

import * as React from "react";
import * as R from "recharts";
import { useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { duration } from "@/lib/motion";

type Row = Record<string, unknown>;

const palette = [1, 2, 3, 4, 5].map((n) => `var(--chart-${n})`);
const pick = (colors: string[] | undefined, i: number) => {
  const list = colors && colors.length ? colors : palette;
  return list[i % list.length];
};
const plain = new Intl.NumberFormat();
const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });
const drawMs = duration.hero * 1000;
const tick = { fill: "var(--muted-foreground)", fontSize: 12 };

export interface ChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Rows. Any objects; values are read by key. */
  data: readonly object[];
  /** Key holding the x-axis label (or the slice name for Donut). */
  index: string;
  /** Keys holding the series values (Donut uses the first). */
  categories: string[];
  /** CSS colours, cycled per series. Defaults to the chart palette. */
  colors?: string[];
  /** @default true */
  showLegend?: boolean;
  /** @default true */
  showGrid?: boolean;
  /** @default true */
  showTooltip?: boolean;
  /** Formats values in the tooltip and data table. Defaults to Intl. */
  valueFormatter?: (n: number) => string;
  /** Accessible name; also the caption of the hidden data table. @default "Chart" */
  title?: string;
  /** Plot height in px. @default 256 */
  height?: number;
  /** Stack series (Area and Bar). @default false */
  stacked?: boolean;
}

interface TooltipItem {
  name?: string | number;
  value?: number | string;
  color?: string;
}
function TooltipBox({ active, payload, label, fmt, swatch }: { active?: boolean; payload?: readonly TooltipItem[]; label?: unknown; fmt: (n: number) => string; swatch?: (name: string) => string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      {label != null && label !== "" ? <div className="mb-1 font-medium">{String(label)}</div> : null}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: swatch ? swatch(String(p.name)) : p.color }} />
          <span className="text-muted-foreground">{p.name}</span>
          <span className="ms-auto ps-3 font-medium tabular-nums">{fmt(Number(p.value))}</span>
        </div>
      ))}
    </div>
  );
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
      {items.map((it) => (
        <li key={it.label} className="inline-flex items-center gap-2">
          <span className="size-2.5 rounded-full" style={{ background: it.color }} />
          {it.label}
        </li>
      ))}
    </ul>
  );
}

/** Visually hidden table: the accessible equivalent of the plot. */
function DataFallback({ title, headers, rows }: { title: string; headers: string[]; rows: string[][] }) {
  return (
    <table className="sr-only">
      <caption>{title}</caption>
      <thead>
        <tr>{headers.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>{r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}</tr>
        ))}
      </tbody>
    </table>
  );
}

/** Mounts the plot once it scrolls into view so Recharts' draw-in plays then. */
function Shell({
  title = "Chart",
  height = 256,
  className,
  legend,
  table,
  overlay,
  render,
  ...props
}: Omit<React.HTMLAttributes<HTMLDivElement>, "children"> & {
  title?: string;
  height?: number;
  legend?: React.ReactNode;
  table: React.ReactNode;
  overlay?: React.ReactNode;
  render: (env: { rtl: boolean; animate: boolean }) => React.ReactElement;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => {
    if (ref.current) setRtl(getComputedStyle(ref.current).direction === "rtl");
  }, []);
  return (
    <div ref={ref} role="group" aria-label={title} className={cn("flex w-full flex-col gap-3 text-foreground", className)} {...props}>
      <div aria-hidden="true" className="relative w-full" style={{ height }}>
        {inView ? (
          <R.ResponsiveContainer width="100%" height="100%">
            {render({ rtl, animate: !reducedMotion })}
          </R.ResponsiveContainer>
        ) : null}
        {overlay}
      </div>
      {legend}
      {table}
    </div>
  );
}

function Cartesian({
  kind,
  data,
  index,
  categories,
  colors,
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  valueFormatter,
  title = "Chart",
  stacked = false,
  ...props
}: ChartProps & { kind: "area" | "bar" | "line" }) {
  const uid = React.useId().replace(/:/g, "");
  const rows = data as Row[];
  const fmt = valueFormatter ?? plain.format;
  const axisFmt = valueFormatter ?? compact.format;
  const stackId = stacked ? "stack" : undefined;

  return (
    <Shell
      title={title}
      legend={showLegend ? <Legend items={categories.map((c, i) => ({ label: c, color: pick(colors, i) }))} /> : null}
      table={<DataFallback title={title} headers={[index, ...categories]} rows={rows.map((r) => [String(r[index]), ...categories.map((c) => fmt(Number(r[c])))])} />}
      render={({ rtl, animate }) => {
        const anim = { isAnimationActive: animate, animationDuration: drawMs, animationEasing: "ease-out" as const };
        const axes = [
          showGrid ? <R.CartesianGrid key="grid" vertical={false} stroke="var(--border)" strokeDasharray="3 3" /> : null,
          <R.XAxis key="x" dataKey={index} reversed={rtl} tickLine={false} axisLine={false} tickMargin={8} tick={tick} />,
          <R.YAxis key="y" orientation={rtl ? "right" : "left"} width={44} tickLine={false} axisLine={false} tickFormatter={(v: number) => axisFmt(v)} tick={tick} />,
          showTooltip ? (
            <R.Tooltip key="tip" isAnimationActive={false} cursor={kind === "bar" ? { fill: "var(--muted)", opacity: 0.5 } : { stroke: "var(--border)" }} content={<TooltipBox fmt={fmt} />} />
          ) : null,
        ];
        const margin = { top: 8, right: 8, bottom: 0, left: 0 };
        if (kind === "area")
          return (
            <R.AreaChart data={rows} margin={margin} accessibilityLayer={false}>
              <defs>
                {categories.map((c, i) => (
                  <linearGradient key={c} id={`${uid}-${i}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={pick(colors, i)} stopOpacity={0.35} />
                    <stop offset="100%" stopColor={pick(colors, i)} stopOpacity={0} />
                  </linearGradient>
                ))}
              </defs>
              {axes}
              {categories.map((c, i) => (
                <R.Area key={c} type="monotone" dataKey={c} name={c} stackId={stackId} stroke={pick(colors, i)} strokeWidth={2} fill={`url(#${uid}-${i})`} dot={false} {...anim} />
              ))}
            </R.AreaChart>
          );
        if (kind === "line")
          return (
            <R.LineChart data={rows} margin={margin} accessibilityLayer={false}>
              {axes}
              {categories.map((c, i) => (
                <R.Line key={c} type="monotone" dataKey={c} name={c} stroke={pick(colors, i)} strokeWidth={2} dot={false} activeDot={{ r: 4 }} {...anim} />
              ))}
            </R.LineChart>
          );
        return (
          <R.BarChart data={rows} margin={margin} accessibilityLayer={false}>
            {axes}
            {categories.map((c, i) => (
              <R.Bar key={c} dataKey={c} name={c} stackId={stackId} fill={pick(colors, i)} radius={stacked ? 0 : [4, 4, 0, 0]} {...anim} />
            ))}
          </R.BarChart>
        );
      }}
      {...props}
    />
  );
}

export const AreaChart = (props: ChartProps) => <Cartesian kind="area" {...props} />;
export const BarChart = (props: ChartProps) => <Cartesian kind="bar" {...props} />;
export const LineChart = (props: ChartProps) => <Cartesian kind="line" {...props} />;

export function DonutChart({ data, index, categories, colors, showLegend = true, showTooltip = true, valueFormatter, title = "Chart", ...props }: ChartProps) {
  const rows = data as Row[];
  const key = categories[0];
  const fmt = valueFormatter ?? plain.format;
  const total = rows.reduce((s, r) => s + Number(r[key] ?? 0), 0);
  const names = rows.map((r) => String(r[index]));
  const colorOf = (name: string) => pick(colors, Math.max(0, names.indexOf(name)));

  return (
    <Shell
      title={title}
      legend={showLegend ? <Legend items={names.map((l, i) => ({ label: l, color: pick(colors, i) }))} /> : null}
      table={<DataFallback title={title} headers={[index, key]} rows={rows.map((r) => [String(r[index]), fmt(Number(r[key]))])} />}
      overlay={
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold tabular-nums">{fmt(total)}</span>
          <span className="text-xs text-muted-foreground">Total</span>
        </div>
      }
      render={({ animate }) => (
        <R.PieChart accessibilityLayer={false}>
          {showTooltip ? <R.Tooltip isAnimationActive={false} content={<TooltipBox fmt={fmt} swatch={colorOf} />} /> : null}
          <R.Pie data={rows} dataKey={key} nameKey={index} innerRadius="62%" outerRadius="92%" paddingAngle={2} cornerRadius={4} stroke="none" isAnimationActive={animate} animationDuration={drawMs} animationEasing="ease-out">
            {rows.map((_, i) => (
              <R.Cell key={i} fill={pick(colors, i)} />
            ))}
          </R.Pie>
        </R.PieChart>
      )}
      {...props}
    />
  );
}

export interface SparklineProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Numbers, or rows read through `categories[0]`. */
  data: readonly (number | object)[];
  /** Key of the value to plot when `data` holds objects. @default "value" */
  categories?: string[];
  colors?: string[];
  valueFormatter?: (n: number) => string;
  /** Accessible name. @default "Trend" */
  title?: string;
  /** @default 40 */
  height?: number;
}

export function Sparkline({ data, categories = ["value"], colors, valueFormatter, title = "Trend", height = 40, className, ...props }: SparklineProps) {
  const uid = React.useId().replace(/:/g, "");
  const key = categories[0];
  const fmt = valueFormatter ?? plain.format;
  const rows: Row[] = data.map((d, i) => (typeof d === "number" ? { i, [key]: d } : (d as Row)));
  const c = pick(colors, 0);
  return (
    <Shell
      title={title}
      height={height}
      className={cn("w-32", className)}
      table={<DataFallback title={title} headers={["Point", key]} rows={rows.map((r, i) => [String(i + 1), fmt(Number(r[key]))])} />}
      render={({ animate }) => (
        <R.AreaChart data={rows} margin={{ top: 2, right: 0, bottom: 2, left: 0 }} accessibilityLayer={false}>
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={c} stopOpacity={0.3} />
              <stop offset="100%" stopColor={c} stopOpacity={0} />
            </linearGradient>
          </defs>
          <R.XAxis hide />
          <R.YAxis hide domain={["dataMin", "dataMax"]} />
          <R.Area type="monotone" dataKey={key} stroke={c} strokeWidth={1.5} fill={`url(#${uid})`} dot={false} isAnimationActive={animate} animationDuration={drawMs} animationEasing="ease-out" />
        </R.AreaChart>
      )}
      {...props}
    />
  );
}
