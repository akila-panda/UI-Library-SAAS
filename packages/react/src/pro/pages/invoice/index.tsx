"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ───────────────────────── reveal (inlined so the block installs on its own) ───────────────────────── */

type RevealState = "idle" | "armed" | "shown";
const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

function useReveal<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  const [state, setState] = React.useState<RevealState>("idle");
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      setState("shown");
      return;
    }
    setState("armed");
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setState("shown");
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, state] as const;
}

const revealClass =
  "transition-[opacity,translate] duration-(--duration-base) ease-(--ease-enter) data-[reveal=armed]:translate-y-(--distance-reveal) data-[reveal=armed]:opacity-0 motion-reduce:duration-(--duration-fast) motion-reduce:data-[reveal=armed]:translate-y-0";

/* ───────────────────────── public types ───────────────────────── */

export type InvoiceStatus = "draft" | "open" | "paid" | "overdue" | "void";

export interface InvoiceParty {
  name: string;
  address?: string[];
  email?: string;
  taxId?: string;
}
export interface InvoiceItem {
  id: string;
  description: string;
  detail?: string;
  quantity: number;
  /** Price of one unit in major units (e.g. 49.5 for $49.50). */
  unitPrice: number;
  /** Percent, e.g. 20 for 20%. */
  taxRate?: number;
}
export interface InvoiceData {
  number: string;
  status: InvoiceStatus;
  issueDate: Date | string | number;
  dueDate: Date | string | number;
  paidAt?: Date | string | number;
  /** ISO 4217 code. */
  currency: string;
  from: InvoiceParty;
  to: InvoiceParty;
  items: InvoiceItem[];
  /** Amount in major units, subtracted from the subtotal. */
  discount?: { label: string; amount: number };
  notes?: React.ReactNode;
  terms?: React.ReactNode;
  payment?: React.ReactNode;
}

export interface InvoiceLabels {
  invoice: string;
  from: string;
  billedTo: string;
  issued: string;
  due: string;
  paidOn: string;
  description: string;
  quantity: string;
  unitPrice: string;
  tax: string;
  amount: string;
  subtotal: string;
  total: string;
  amountDue: string;
  amountPaid: string;
  notes: string;
  terms: string;
  payment: string;
  pay: string;
  paying: string;
  download: string;
  print: string;
  paidMessage: string;
  generic: string;
  taxId: string;
  items: string;
  status: Record<InvoiceStatus, string>;
}
export const defaultInvoiceLabels: InvoiceLabels = {
  invoice: "Invoice",
  from: "From",
  billedTo: "Billed to",
  issued: "Issued",
  due: "Due",
  paidOn: "Paid on",
  description: "Description",
  quantity: "Qty",
  unitPrice: "Unit price",
  tax: "Tax",
  amount: "Amount",
  subtotal: "Subtotal",
  total: "Total",
  amountDue: "Amount due",
  amountPaid: "Amount paid",
  notes: "Notes",
  terms: "Terms",
  payment: "Payment details",
  pay: "Pay now",
  paying: "Processing…",
  download: "Download",
  print: "Print",
  paidMessage: "Payment received. Thank you.",
  generic: "Something went wrong. Please try again.",
  taxId: "Tax ID",
  items: "Line items",
  status: { draft: "Draft", open: "Open", paid: "Paid", overdue: "Overdue", void: "Void" },
};

export interface InvoicePageProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  invoice: InvoiceData;
  onPay?: () => void | Promise<void>;
  onDownload?: () => void;
  onPrint?: () => void;
  actions?: React.ReactNode;
  locale?: string;
  labels?: Partial<InvoiceLabels>;
  headingLevel?: 1 | 2;
}

/* ───────────────────────── maths (whole minor units, so sums never drift) ───────────────────────── */

const minorDigits = (currency: string, locale?: string) =>
  new Intl.NumberFormat(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;

/** Totals for an invoice in major units. Exported so you can show the same numbers elsewhere. */
export function calculateInvoice(invoice: Pick<InvoiceData, "items" | "discount" | "currency">, locale?: string) {
  const f = 10 ** minorDigits(invoice.currency, locale);
  const lines = invoice.items.map((it) => {
    const net = Math.round(it.quantity * it.unitPrice * f);
    const tax = Math.round((net * (it.taxRate ?? 0)) / 100);
    return { id: it.id, net, tax };
  });
  const subtotal = lines.reduce((s, l) => s + l.net, 0);
  const tax = lines.reduce((s, l) => s + l.tax, 0);
  const discount = Math.round((invoice.discount?.amount ?? 0) * f);
  const total = subtotal - discount + tax;
  return {
    lines: Object.fromEntries(lines.map((l) => [l.id, l.net / f])) as Record<string, number>,
    subtotal: subtotal / f,
    discount: discount / f,
    tax: tax / f,
    total: total / f,
  };
}

const statusSymbol: Record<InvoiceStatus, string> = { draft: "○", open: "◔", paid: "✓", overdue: "!", void: "–" };

/* ───────────────────────── component ───────────────────────── */

export function InvoicePage({
  invoice,
  onPay,
  onDownload,
  onPrint,
  actions,
  locale,
  labels: labelOverrides,
  headingLevel = 1,
  className,
  ...props
}: InvoicePageProps) {
  const labels = { ...defaultInvoiceLabels, ...labelOverrides, status: { ...defaultInvoiceLabels.status, ...labelOverrides?.status } };
  const H1 = `h${headingLevel}` as "h1";
  const H2 = `h${headingLevel + 1}` as "h2";
  const id = React.useId();
  const [ref, state] = useReveal<HTMLDivElement>();
  const money = React.useMemo(() => new Intl.NumberFormat(locale, { style: "currency", currency: invoice.currency }), [locale, invoice.currency]);
  const date = React.useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "long" }), [locale]);
  const when = (d: InvoiceData["issueDate"]) => (Number.isNaN(new Date(d).getTime()) ? "" : date.format(new Date(d)));
  const iso = (d: InvoiceData["issueDate"]) => (Number.isNaN(new Date(d).getTime()) ? undefined : new Date(d).toISOString());
  const calc = React.useMemo(() => calculateInvoice(invoice, locale), [invoice, locale]);

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [paid, setPaid] = React.useState(false);
  const payable = !paid && (invoice.status === "open" || invoice.status === "overdue") && !!onPay;
  const status = paid ? "paid" : invoice.status;
  const settled = status === "paid";
  const pay = async () => {
    if (busy || !onPay) return;
    setBusy(true);
    setError(null);
    try {
      await onPay();
      setPaid(true);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : labels.generic);
    } finally {
      setBusy(false);
    }
  };

  const btn = "inline-flex h-10 items-center justify-center rounded-lg border border-border px-4 text-sm font-medium transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  const party = (p: InvoiceParty, heading: string, key: string) => (
    <div className="flex flex-col gap-1 text-sm">
      <H2 id={`${id}-${key}`} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {heading}
      </H2>
      <p className="font-medium">{p.name}</p>
      {p.address?.map((l) => (
        <p key={l} className="text-muted-foreground">
          {l}
        </p>
      ))}
      {p.email ? <p className="text-muted-foreground">{p.email}</p> : null}
      {p.taxId ? (
        <p className="text-muted-foreground">
          {labels.taxId}: <span dir="ltr">{p.taxId}</span>
        </p>
      ) : null}
    </div>
  );

  const hasTax = invoice.items.some((i) => i.taxRate);

  return (
    <div data-slot="invoice-page" className={cn("mx-auto flex w-full max-w-4xl flex-col gap-4 px-4 py-8 sm:px-6 print:max-w-none print:p-0", className)} {...props}>
      <div data-slot="invoice-actions" className="flex flex-wrap items-center justify-end gap-2 print:hidden">
        {actions}
        {onDownload ? (
          <button type="button" onClick={onDownload} className={btn}>
            {labels.download}
          </button>
        ) : null}
        <button type="button" onClick={onPrint ?? (() => window.print())} className={btn}>
          {labels.print}
        </button>
        {payable ? (
          <button
            type="button"
            data-slot="invoice-pay"
            disabled={busy}
            onClick={() => void pay()}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-(--duration-fast) hover:bg-primary/90 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {busy ? labels.paying : `${labels.pay} · ${money.format(calc.total)}`}
          </button>
        ) : null}
      </div>
      <p role="alert" className="min-h-4 text-end text-sm text-destructive print:hidden">
        {error}
      </p>
      <p role="status" className="sr-only">
        {paid ? labels.paidMessage : ""}
      </p>

      <article
        ref={ref}
        data-reveal={state}
        aria-labelledby={`${id}-title`}
        className={cn("flex flex-col gap-8 rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-xs sm:p-10 print:rounded-none print:border-0 print:p-0 print:shadow-none", revealClass)}
      >
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <H1 id={`${id}-title`} className="text-2xl font-semibold tracking-tight">
              {labels.invoice} <span dir="ltr" className="tabular-nums">{invoice.number}</span>
            </H1>
            <p data-slot="invoice-status" data-status={status} className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border px-2.5 py-0.5 text-xs font-medium">
              <span aria-hidden="true">{statusSymbol[status]}</span>
              {labels.status[status]}
            </p>
          </div>
          <dl className="m-0 grid grid-cols-[auto_auto] gap-x-6 gap-y-1 text-sm">
            <dt className="text-muted-foreground">{labels.issued}</dt>
            <dd className="m-0 text-end"><time dateTime={iso(invoice.issueDate)}>{when(invoice.issueDate)}</time></dd>
            <dt className="text-muted-foreground">{labels.due}</dt>
            <dd className="m-0 text-end"><time dateTime={iso(invoice.dueDate)}>{when(invoice.dueDate)}</time></dd>
            {settled && invoice.paidAt ? (
              <>
                <dt className="text-muted-foreground">{labels.paidOn}</dt>
                <dd className="m-0 text-end"><time dateTime={iso(invoice.paidAt)}>{when(invoice.paidAt)}</time></dd>
              </>
            ) : null}
          </dl>
        </header>

        <section className="grid gap-6 sm:grid-cols-2" aria-label={`${labels.from} / ${labels.billedTo}`}>
          {party(invoice.from, labels.from, "from")}
          {party(invoice.to, labels.billedTo, "to")}
        </section>

        <div role="region" aria-label={labels.items} tabIndex={0} className="-mx-2 overflow-x-auto px-2 focus-visible:outline-2 focus-visible:outline-ring print:overflow-visible">
          <table data-slot="invoice-table" className="w-full min-w-[34rem] border-collapse text-sm">
            <caption className="sr-only">{labels.items}</caption>
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="py-2 pe-3 text-start font-medium">{labels.description}</th>
                <th scope="col" className="px-3 py-2 text-end font-medium">{labels.quantity}</th>
                <th scope="col" className="px-3 py-2 text-end font-medium">{labels.unitPrice}</th>
                {hasTax ? <th scope="col" className="px-3 py-2 text-end font-medium">{labels.tax}</th> : null}
                <th scope="col" className="ps-3 py-2 text-end font-medium">{labels.amount}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {invoice.items.map((it) => (
                <tr key={it.id} data-slot="invoice-row">
                  <th scope="row" className="py-3 pe-3 text-start font-normal">
                    <span className="block font-medium">{it.description}</span>
                    {it.detail ? <span className="block text-xs text-muted-foreground">{it.detail}</span> : null}
                  </th>
                  <td className="px-3 py-3 text-end tabular-nums" dir="ltr">{it.quantity}</td>
                  <td className="px-3 py-3 text-end tabular-nums" dir="ltr">{money.format(it.unitPrice)}</td>
                  {hasTax ? <td className="px-3 py-3 text-end tabular-nums" dir="ltr">{it.taxRate ? `${it.taxRate}%` : "–"}</td> : null}
                  <td className="ps-3 py-3 text-end font-medium tabular-nums" dir="ltr">{money.format(calc.lines[it.id])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <dl data-slot="invoice-totals" className="m-0 ms-auto grid w-full max-w-xs grid-cols-[1fr_auto] gap-x-0 gap-y-2 text-sm">
          <dt className="pe-6 text-muted-foreground">{labels.subtotal}</dt>
          <dd className="m-0 text-end tabular-nums" dir="ltr">{money.format(calc.subtotal)}</dd>
          {invoice.discount ? (
            <>
              <dt className="pe-6 text-muted-foreground">{invoice.discount.label}</dt>
              <dd className="m-0 text-end tabular-nums" dir="ltr">{money.format(-calc.discount)}</dd>
            </>
          ) : null}
          {hasTax ? (
            <>
              <dt className="pe-6 text-muted-foreground">{labels.tax}</dt>
              <dd className="m-0 text-end tabular-nums" dir="ltr">{money.format(calc.tax)}</dd>
            </>
          ) : null}
          <dt className="pe-6 border-t border-border pt-2 font-medium">{labels.total}</dt>
          <dd data-slot="invoice-total" className="m-0 border-t border-border pt-2 text-end font-medium tabular-nums" dir="ltr">{money.format(calc.total)}</dd>
          <dt className="pe-6 text-base font-semibold">{settled ? labels.amountPaid : labels.amountDue}</dt>
          <dd data-slot="invoice-due" className="m-0 text-end text-base font-semibold tabular-nums" dir="ltr">{money.format(status === "void" ? 0 : calc.total)}</dd>
        </dl>

        {invoice.payment || invoice.notes || invoice.terms ? (
          <footer className="grid gap-6 border-t border-border pt-6 text-sm sm:grid-cols-2">
            {invoice.payment ? (
              <div className="flex flex-col gap-1">
                <H2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{labels.payment}</H2>
                <div className="text-muted-foreground">{invoice.payment}</div>
              </div>
            ) : null}
            {invoice.notes ? (
              <div className="flex flex-col gap-1">
                <H2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{labels.notes}</H2>
                <div className="text-muted-foreground">{invoice.notes}</div>
              </div>
            ) : null}
            {invoice.terms ? (
              <div className="flex flex-col gap-1 sm:col-span-2">
                <H2 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{labels.terms}</H2>
                <div className="text-muted-foreground">{invoice.terms}</div>
              </div>
            ) : null}
          </footer>
        ) : null}
      </article>
    </div>
  );
}

export default InvoicePage;
