"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced as reducedTransition, spring, stagger } from "@/lib/motion";

export type OrderStatus = "processing" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: string;
  name: string;
  variant?: string;
  quantity: number;
  /** Unit price in major units. */
  price: number;
  image?: { src: string; alt?: string };
}

export interface OrderTrackingStep {
  label: string;
  date?: Date | string | number;
  done: boolean;
}

export interface Order {
  id: string;
  number: string;
  date: Date | string | number;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  shipping?: { address: string[]; method?: string };
  tracking?: { carrier?: string; trackingNumber?: string; steps: OrderTrackingStep[] };
}

export interface OrderHistoryLabels {
  filters: string;
  all: string;
  processing: string;
  shipped: string;
  delivered: string;
  cancelled: string;
  search: string;
  /** `{count}` is the number of orders. */
  results: string;
  order: string;
  placedOn: string;
  total: string;
  /** `{count}` is the number of items. */
  items: string;
  /** Used when there is exactly one item. */
  itemOne: string;
  showDetails: string;
  hideDetails: string;
  quantity: string;
  shippingTo: string;
  tracking: string;
  completed: string;
  upcoming: string;
  reorder: string;
  track: string;
  invoice: string;
  showMore: string;
  empty: string;
  clearFilters: string;
}

const defaultLabels: OrderHistoryLabels = {
  filters: "Filter by status",
  all: "All",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  search: "Search orders",
  results: "{count} orders",
  order: "Order",
  placedOn: "Placed on",
  total: "Total",
  items: "{count} items",
  itemOne: "{count} item",
  showDetails: "Show details",
  hideDetails: "Hide details",
  quantity: "Qty",
  shippingTo: "Shipping to",
  tracking: "Tracking",
  completed: "Completed",
  upcoming: "Upcoming",
  reorder: "Reorder",
  track: "Track order",
  invoice: "Invoice",
  showMore: "Show more orders",
  empty: "No orders match your search",
  clearFilters: "Clear filters",
};

export interface OrderHistoryProps extends Omit<React.ComponentProps<"section">, "title"> {
  orders: Order[];
  currency?: string;
  locale?: string;
  pageSize?: number;
  defaultExpandedId?: string;
  onReorder?: (order: Order) => void;
  onTrack?: (order: Order) => void;
  onInvoice?: (order: Order) => void;
  title?: React.ReactNode;
  description?: React.ReactNode;
  labels?: Partial<OrderHistoryLabels>;
}

const STATUSES: OrderStatus[] = ["processing", "shipped", "delivered", "cancelled"];

const dot: Record<OrderStatus, string> = {
  processing: "bg-muted-foreground",
  shipped: "bg-primary",
  delivered: "bg-chart-2",
  cancelled: "bg-destructive",
};

const btn =
  "inline-flex h-9 items-center rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3.5 text-sm font-medium transition-colors duration-(--duration-instant) hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function OrderHistory({
  orders,
  currency = "USD",
  locale,
  pageSize = 5,
  defaultExpandedId,
  onReorder,
  onTrack,
  onInvoice,
  title = "Order history",
  description,
  labels: labelsProp,
  className,
  ...props
}: OrderHistoryProps) {
  const labels = { ...defaultLabels, ...labelsProp };
  const reducedMotion = useReducedMotion();
  const uid = React.useId();
  const [status, setStatus] = React.useState<OrderStatus | "all">("all");
  const [query, setQuery] = React.useState("");
  const [shown, setShown] = React.useState(pageSize);
  const [expanded, setExpanded] = React.useState<string | null>(defaultExpandedId ?? null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const moreFrom = React.useRef<number | null>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency }), [locale, currency]);
  const dateFmt = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }), [locale]);

  const q = query.trim().toLocaleLowerCase(locale);
  const filtered = orders.filter(
    (o) =>
      (status === "all" || o.status === status) &&
      (!q || o.number.toLocaleLowerCase(locale).includes(q) || o.items.some((i) => i.name.toLocaleLowerCase(locale).includes(q))),
  );
  const visible = filtered.slice(0, shown);

  React.useEffect(() => {
    if (moreFrom.current === null) return;
    listRef.current?.querySelectorAll<HTMLElement>("[data-order-toggle]")[moreFrom.current]?.focus();
    moreFrom.current = null;
  }, [shown]);

  const clear = () => {
    setStatus("all");
    setQuery("");
    setShown(pageSize);
    searchRef.current?.focus();
  };

  const rowTransition = { ...spring.snappy };
  const reveal = (i: number) => ({
    initial: reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal },
    animate: { opacity: 1, y: 0 },
    transition: reducedMotion
      ? { ...reducedTransition }
      : { duration: duration.base, ease: ease.enter, delay: Math.min(i, stagger.maxItems) * stagger.base, layout: rowTransition },
  });

  const statusLabel = (s: OrderStatus) => labels[s];
  const countLabel = (n: number) => (n === 1 ? labels.itemOne : labels.items).replace("{count}", String(n));
  const titleId = `${uid}-title`;

  return (
    <section aria-labelledby={titleId} className={cn("mx-auto w-full max-w-3xl px-4 py-10 text-start text-foreground", className)} {...props}>
      <header className="mb-6">
        <h2 id={titleId} className="text-2xl font-semibold tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </header>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={labels.filters} className="flex flex-wrap gap-2">
          {(["all", ...STATUSES] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => {
                setStatus(s);
                setShown(pageSize);
              }}
              className={cn(
                "rounded-full border px-3.5 py-1 text-sm transition-colors duration-(--duration-instant) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                status === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground hover:text-foreground",
              )}
            >
              {labels[s]}
            </button>
          ))}
        </div>
        <div>
          <label htmlFor={`${uid}-q`} className="sr-only">{labels.search}</label>
          <input
            ref={searchRef}
            id={`${uid}-q`}
            type="search"
            value={query}
            placeholder={labels.search}
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(pageSize);
            }}
            className="h-9 w-full rounded-[calc(var(--radius)-2px)] border border-border bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-56"
          />
        </div>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{labels.results.replace("{count}", String(filtered.length))}</p>

      {filtered.length === 0 ? (
        <div className="rounded-[var(--radius)] border border-dashed border-border p-10 text-center">
          <p className="text-sm text-muted-foreground">{labels.empty}</p>
          <button type="button" onClick={clear} className={cn(btn, "mt-4")}>{labels.clearFilters}</button>
        </div>
      ) : (
        <ul ref={listRef} className="flex flex-col gap-4">
          <AnimatePresence initial mode="popLayout">
            {visible.map((o, idx) => {
              const open = expanded === o.id;
              const panelId = `${uid}-${o.id}-panel`;
              const count = o.items.reduce((n, i) => n + i.quantity, 0);
              return (
                <motion.li
                  key={o.id}
                  layout={reducedMotion ? false : "position"}
                  {...reveal(idx % pageSize)}
                  exit={{ opacity: 0 }}
                >
                  <article className="overflow-hidden rounded-[var(--radius)] border border-border bg-card text-card-foreground shadow-xs">
                    <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 p-5">
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold">
                          {labels.order} <span className="tabular-nums">{o.number}</span>
                        </h3>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {labels.placedOn} <time dateTime={new Date(o.date).toISOString()}>{dateFmt.format(new Date(o.date))}</time>
                        </p>
                        <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium">
                          <span aria-hidden="true" className={cn("size-2 rounded-full", dot[o.status])} />
                          {statusLabel(o.status)}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="text-sm text-muted-foreground">{labels.total}</p>
                        <p className="text-lg font-semibold tabular-nums">{money.format(o.total)}</p>
                        <p className="text-xs text-muted-foreground">{countLabel(count)}</p>
                      </div>
                      <ul className="flex w-full items-center gap-2" aria-label={countLabel(count)}>
                        {o.items.slice(0, 5).map((it) => (
                          <li key={it.id} className="size-12 overflow-hidden rounded-md border border-border bg-muted">
                            {it.image ? (
                              <img src={it.image.src} alt={it.image.alt ?? it.name} className="size-full object-cover" />
                            ) : (
                              <span title={it.name} className="grid size-full place-items-center text-sm font-semibold text-muted-foreground">
                                <span aria-hidden="true">{it.name.charAt(0)}</span>
                                <span className="sr-only">{it.name}</span>
                              </span>
                            )}
                          </li>
                        ))}
                        {o.items.length > 5 && <li className="text-sm text-muted-foreground">+{o.items.length - 5}</li>}
                      </ul>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3">
                      <button
                        type="button"
                        data-order-toggle
                        aria-expanded={open}
                        aria-controls={panelId}
                        onClick={() => setExpanded(open ? null : o.id)}
                        className={btn}
                      >
                        {open ? labels.hideDetails : labels.showDetails}
                        <span className="sr-only"> {labels.order} {o.number}</span>
                      </button>
                      {onTrack && (o.status === "shipped" || o.status === "processing") && (
                        <button type="button" onClick={() => onTrack(o)} className={btn} aria-label={`${labels.track} ${o.number}`}>{labels.track}</button>
                      )}
                      {onInvoice && o.status !== "cancelled" && (
                        <button type="button" onClick={() => onInvoice(o)} className={btn} aria-label={`${labels.invoice} ${o.number}`}>{labels.invoice}</button>
                      )}
                      {onReorder && (
                        <button type="button" onClick={() => onReorder(o)} className={cn(btn, "ms-auto border-primary bg-primary text-primary-foreground hover:bg-primary/90")} aria-label={`${labels.reorder} ${o.number}`}>
                          {labels.reorder}
                        </button>
                      )}
                    </div>

                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={panelId}
                          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, height: "auto" }}
                          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                          transition={reducedMotion ? { ...reducedTransition } : { duration: duration.base, ease: ease.enter }}
                          className="overflow-hidden"
                        >
                          <div className="grid gap-6 border-t border-border p-5 sm:grid-cols-2">
                            <ul className="flex flex-col gap-3 sm:col-span-2">
                              {o.items.map((it) => (
                                <li key={it.id} className="flex items-baseline justify-between gap-4 text-sm">
                                  <span className="min-w-0">
                                    <span className="font-medium">{it.name}</span>
                                    {it.variant && <span className="text-muted-foreground"> · {it.variant}</span>}
                                    <span className="block text-xs text-muted-foreground">{labels.quantity} {it.quantity}</span>
                                  </span>
                                  <span className="shrink-0 tabular-nums">{money.format(it.price * it.quantity)}</span>
                                </li>
                              ))}
                            </ul>
                            {o.shipping && (
                              <div>
                                <h4 className="text-sm font-semibold">{labels.shippingTo}</h4>
                                <address className="mt-1 text-sm not-italic text-muted-foreground">
                                  {o.shipping.address.map((l) => (<span key={l} className="block">{l}</span>))}
                                </address>
                                {o.shipping.method && <p className="mt-1 text-xs text-muted-foreground">{o.shipping.method}</p>}
                              </div>
                            )}
                            {o.tracking && (
                              <div>
                                <h4 className="text-sm font-semibold">{labels.tracking}</h4>
                                {(o.tracking.carrier || o.tracking.trackingNumber) && (
                                  <p className="mt-1 text-xs text-muted-foreground">
                                    {o.tracking.carrier} {o.tracking.trackingNumber && <span className="tabular-nums">{o.tracking.trackingNumber}</span>}
                                  </p>
                                )}
                                <ol className="mt-3 flex flex-col gap-3">
                                  {o.tracking.steps.map((st) => (
                                    <li key={st.label} className="flex items-start gap-3 text-sm">
                                      <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full border", st.done ? "border-primary bg-primary" : "border-border bg-background")} />
                                      <span>
                                        <span className={st.done ? "font-medium" : "text-muted-foreground"}>{st.label}</span>
                                        <span className="sr-only"> ({st.done ? labels.completed : labels.upcoming})</span>
                                        {st.date && (
                                          <time dateTime={new Date(st.date).toISOString()} className="block text-xs text-muted-foreground">
                                            {dateFmt.format(new Date(st.date))}
                                          </time>
                                        )}
                                      </span>
                                    </li>
                                  ))}
                                </ol>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </article>
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      {filtered.length > shown && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              moreFrom.current = shown;
              setShown((n) => n + pageSize);
            }}
            className={btn}
          >
            {labels.showMore}
          </button>
        </div>
      )}
    </section>
  );
}
