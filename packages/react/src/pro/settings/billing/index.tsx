"use client";

import * as React from "react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { cn } from "@/lib/utils";
import { distance, duration, ease, spring, stagger } from "@/lib/motion";

export type PlanStatus = "active" | "trialing" | "past_due" | "canceled";
export type InvoiceStatus = "paid" | "open" | "failed" | "refunded";

export interface BillingPlan {
  name: string;
  /** Pre-formatted price, e.g. "$29". */
  price: string;
  /** Text after the price, e.g. "month". */
  interval: string;
  description?: string;
  /** Pre-formatted renewal (or end) date line, e.g. "Renews on 12 Jan 2027". */
  renews?: string;
  status?: PlanStatus;
}

export interface UsageMeterItem {
  id: string;
  label: string;
  used: number;
  limit: number;
  /** Format a number for display. Defaults to `toLocaleString()`. */
  format?: (n: number) => string;
}

export interface PaymentMethod {
  /** Card brand as text, e.g. "Visa". */
  brand: string;
  last4: string;
  /** Pre-formatted expiry, e.g. "08/28". */
  expires: string;
}

export interface Invoice {
  id: string;
  /** Pre-formatted date. */
  date: string;
  description: string;
  /** Pre-formatted amount. */
  amount: string;
  status: InvoiceStatus;
  /** Download link (PDF). */
  href?: string;
}

export interface SettingsBillingLabels {
  title: string;
  description: string;
  currentPlan: string;
  changePlan: string;
  cancelPlan: string;
  status: Record<PlanStatus, string>;
  usage: string;
  nearLimit: string;
  overLimit: string;
  of: string;
  paymentMethod: string;
  paymentEnds: string;
  paymentExpires: string;
  noPaymentMethod: string;
  updatePayment: string;
  invoices: string;
  noInvoices: string;
  colDate: string;
  colDescription: string;
  colAmount: string;
  colStatus: string;
  colDownload: string;
  download: string;
  invoiceStatus: Record<InvoiceStatus, string>;
  cancelTitle: string;
  cancelBody: string;
  cancelKeep: string;
  cancelConfirm: string;
  cancelPending: string;
  genericError: string;
}

export const defaultBillingLabels: SettingsBillingLabels = {
  title: "Billing",
  description: "Manage your plan, payment method and invoices.",
  currentPlan: "Current plan",
  changePlan: "Change plan",
  cancelPlan: "Cancel plan",
  status: { active: "Active", trialing: "Trial", past_due: "Past due", canceled: "Canceled" },
  usage: "Usage this period",
  nearLimit: "Almost at your limit",
  overLimit: "Over your limit",
  of: "of",
  paymentMethod: "Payment method",
  paymentEnds: "ending in",
  paymentExpires: "Expires",
  noPaymentMethod: "No payment method on file.",
  updatePayment: "Update",
  invoices: "Invoices",
  noInvoices: "No invoices yet.",
  colDate: "Date",
  colDescription: "Description",
  colAmount: "Amount",
  colStatus: "Status",
  colDownload: "Download",
  download: "Download invoice",
  invoiceStatus: { paid: "Paid", open: "Open", failed: "Failed", refunded: "Refunded" },
  cancelTitle: "Cancel your plan?",
  cancelBody: "You keep access until the end of the current period. You can resubscribe at any time.",
  cancelKeep: "Keep plan",
  cancelConfirm: "Cancel plan",
  cancelPending: "Canceling…",
  genericError: "Something went wrong. Try again.",
};

export interface SettingsBillingProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  plan: BillingPlan;
  usage?: UsageMeterItem[];
  paymentMethod?: PaymentMethod | null;
  invoices?: Invoice[];
  onChangePlan?: () => void;
  /** Called after the visitor confirms. Throw to show an error in the dialog. */
  onCancelPlan?: () => void | Promise<void>;
  onUpdatePaymentMethod?: () => void;
  labels?: Partial<Omit<SettingsBillingLabels, "status" | "invoiceStatus">> & {
    status?: Partial<SettingsBillingLabels["status"]>;
    invoiceStatus?: Partial<SettingsBillingLabels["invoiceStatus"]>;
  };
}

const statusTone: Record<PlanStatus, string> = {
  active: "bg-chart-3/15 text-foreground",
  trialing: "bg-primary/10 text-primary",
  past_due: "bg-chart-4/20 text-foreground",
  canceled: "bg-muted text-muted-foreground",
};
const invoiceTone: Record<InvoiceStatus, string> = {
  paid: "bg-chart-3/15 text-foreground",
  open: "bg-primary/10 text-primary",
  failed: "bg-destructive/10 text-destructive",
  refunded: "bg-muted text-muted-foreground",
};

function Badge({ className, children }: { className: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", className)}>{children}</span>;
}

function Card({ title, children, action, className }: { title: string; children: React.ReactNode; action?: React.ReactNode; className?: string }) {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("rounded-[var(--radius)] border border-border bg-card p-6 text-card-foreground", className)}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 id={id} className="text-sm font-semibold text-foreground">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  );
}

const buttonClass =
  "inline-flex h-9 items-center justify-center rounded-[var(--radius)] border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-(--duration-instant) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60";

function UsageMeter({ item, labels, reduced, index }: { item: UsageMeterItem; labels: SettingsBillingLabels; reduced: boolean | null; index: number }) {
  const ratio = item.limit > 0 ? Math.min(item.used / item.limit, 1) : 0;
  const fmt = item.format ?? ((n: number) => n.toLocaleString());
  const level = item.used > item.limit ? "over" : ratio >= 0.9 ? "near" : "ok";
  const text = `${fmt(item.used)} ${labels.of} ${fmt(item.limit)}`;
  const raw = useMotionValue(reduced ? ratio : 0);
  const sprung = useSpring(raw, spring.snappy);
  const ref = React.useRef<HTMLDivElement>(null);
  const [rtl, setRtl] = React.useState(false);
  React.useEffect(() => {
    if (ref.current) setRtl(getComputedStyle(ref.current).direction === "rtl");
  });
  React.useEffect(() => {
    if (reduced) {
      raw.jump(ratio);
      sprung.jump(ratio);
      return;
    }
    const t = window.setTimeout(() => raw.set(ratio), Math.min(index, stagger.maxItems) * stagger.base * 1000);
    return () => window.clearTimeout(t);
  }, [ratio, index, reduced, raw, sprung]);
  const labelId = React.useId();
  return (
    <li className="grid gap-2">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={labelId} className="text-foreground">
          {item.label}
        </span>
        <span className="tabular-nums text-muted-foreground">
          {text}
          {level !== "ok" && <span className={cn("ms-2 font-medium", level === "over" ? "text-destructive" : "text-foreground")}>{level === "over" ? labels.overLimit : labels.nearLimit}</span>}
        </span>
      </div>
      <div
        ref={ref}
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuemin={0}
        aria-valuemax={item.limit}
        aria-valuenow={Math.min(item.used, item.limit)}
        aria-valuetext={text}
        className="h-2 w-full overflow-hidden rounded-full bg-muted"
      >
        <motion.div
          className={cn("h-full w-full rounded-full", level === "over" ? "bg-destructive" : level === "near" ? "bg-chart-4" : "bg-primary")}
          style={{ scaleX: sprung, originX: rtl ? 1 : 0 }}
        />
      </div>
    </li>
  );
}

export function SettingsBilling({
  plan,
  usage = [],
  paymentMethod,
  invoices = [],
  onChangePlan,
  onCancelPlan,
  onUpdatePaymentMethod,
  labels: labelProp,
  className,
  ...props
}: SettingsBillingProps) {
  const labels: SettingsBillingLabels = {
    ...defaultBillingLabels,
    ...labelProp,
    status: { ...defaultBillingLabels.status, ...labelProp?.status },
    invoiceStatus: { ...defaultBillingLabels.invoiceStatus, ...labelProp?.invoiceStatus },
  };
  const reduced = useReducedMotion();
  const uid = React.useId();
  const [confirm, setConfirm] = React.useState(false);
  const [pending, setPending] = React.useState(false);
  const [error, setError] = React.useState("");
  const status = plan.status ?? "active";

  const doCancel = async () => {
    setPending(true);
    setError("");
    try {
      await onCancelPlan?.();
      setConfirm(false);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : labels.genericError);
    } finally {
      setPending(false);
    }
  };

  return (
    <section data-slot="settings-billing" aria-labelledby={`${uid}-title`} className={cn("mx-auto w-full max-w-5xl", className)} {...props}>
      <header className="mb-6">
        <h2 id={`${uid}-title`} className="text-2xl font-semibold tracking-tight text-foreground">
          {labels.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{labels.description}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title={labels.currentPlan} className="lg:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <p className="text-xl font-semibold text-foreground">{plan.name}</p>
                <Badge className={statusTone[status]}>{labels.status[status]}</Badge>
              </div>
              {plan.description && <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>}
              {plan.renews && <p className="mt-3 text-sm text-muted-foreground">{plan.renews}</p>}
            </div>
            <p className="text-end">
              <span className="text-3xl font-semibold tabular-nums text-foreground">{plan.price}</span>
              <span className="text-sm text-muted-foreground"> / {plan.interval}</span>
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={onChangePlan} className="inline-flex h-9 items-center rounded-[var(--radius)] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-instant) hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              {labels.changePlan}
            </button>
            {status !== "canceled" && onCancelPlan && (
              <button type="button" onClick={() => setConfirm(true)} className={buttonClass}>
                {labels.cancelPlan}
              </button>
            )}
          </div>
        </Card>

        <Card title={labels.paymentMethod}>
          {paymentMethod ? (
            <div className="grid gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">
                  {paymentMethod.brand} {labels.paymentEnds} <span className="tabular-nums">{paymentMethod.last4}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {labels.paymentExpires} <span className="tabular-nums">{paymentMethod.expires}</span>
                </p>
              </div>
              <div>
                <button type="button" onClick={onUpdatePaymentMethod} className={buttonClass}>
                  {labels.updatePayment}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{labels.noPaymentMethod}</p>
          )}
        </Card>

        {usage.length > 0 && (
          <Card title={labels.usage} className="lg:col-span-3">
            <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-2">
              {usage.map((u, i) => (
                <UsageMeter key={u.id} item={u} labels={labels} reduced={reduced} index={i} />
              ))}
            </ul>
          </Card>
        )}

        <Card title={labels.invoices} className="lg:col-span-3">
          {invoices.length === 0 ? (
            <p className="text-sm text-muted-foreground">{labels.noInvoices}</p>
          ) : (
            <div className="-mx-6 overflow-x-auto px-6">
              <table className="w-full min-w-[34rem] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-start text-muted-foreground">
                    <th scope="col" className="py-2 pe-4 text-start font-medium">{labels.colDate}</th>
                    <th scope="col" className="py-2 pe-4 text-start font-medium">{labels.colDescription}</th>
                    <th scope="col" className="py-2 pe-4 text-end font-medium">{labels.colAmount}</th>
                    <th scope="col" className="py-2 pe-4 text-start font-medium ps-4">{labels.colStatus}</th>
                    <th scope="col" className="py-2 text-end font-medium">
                      <span className="sr-only">{labels.colDownload}</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv, i) => (
                    <motion.tr
                      key={inv.id}
                      initial={reduced ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-20px" }}
                      transition={{
                        duration: reduced ? duration.fast : duration.base,
                        ease: reduced ? ease.standard : ease.enter,
                        delay: reduced ? 0 : Math.min(i, stagger.maxItems) * stagger.base,
                      }}
                      className="border-b border-border last:border-0"
                    >
                      <td className="whitespace-nowrap py-3 pe-4 tabular-nums text-foreground">{inv.date}</td>
                      <td className="py-3 pe-4 text-foreground">{inv.description}</td>
                      <td className="whitespace-nowrap py-3 pe-4 text-end tabular-nums text-foreground">{inv.amount}</td>
                      <td className="py-3 pe-4 ps-4">
                        <Badge className={invoiceTone[inv.status]}>{labels.invoiceStatus[inv.status]}</Badge>
                      </td>
                      <td className="py-3 text-end">
                        {inv.href && (
                          <a
                            href={inv.href}
                            download
                            className="rounded-sm text-sm font-medium text-ring underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                          >
                            {labels.download}
                            <span className="sr-only"> {inv.date}</span>
                          </a>
                        )}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>

      <AlertDialog.Root open={confirm} onOpenChange={(o) => !pending && setConfirm(o)}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-(--duration-base) ease-(--ease-enter)" />
          <AlertDialog.Content className="fixed start-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius)] border border-border bg-popover p-6 text-popover-foreground shadow-lg outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-(--duration-base) ease-(--ease-enter) rtl:translate-x-1/2">
            <AlertDialog.Title className="text-lg font-semibold">{labels.cancelTitle}</AlertDialog.Title>
            <AlertDialog.Description className="mt-2 text-sm text-muted-foreground">{labels.cancelBody}</AlertDialog.Description>
            <p role="alert" className="mt-3 min-h-5 text-sm leading-5 text-destructive">
              {error}
            </p>
            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel disabled={pending} className={buttonClass}>
                {labels.cancelKeep}
              </AlertDialog.Cancel>
              <AlertDialog.Action
                disabled={pending}
                aria-busy={pending}
                onClick={(e) => {
                  e.preventDefault();
                  void doCancel();
                }}
                className="inline-flex h-9 items-center justify-center rounded-[var(--radius)] bg-destructive px-4 text-sm font-medium text-background transition-colors duration-(--duration-instant) hover:bg-destructive/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
              >
                {pending ? labels.cancelPending : labels.cancelConfirm}
              </AlertDialog.Action>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </section>
  );
}
