"use client";

import { InvoicePage, type InvoiceData } from "./index";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Fictional example invoice: not a real company, bank or tax number. */
const invoice: InvoiceData = {
  number: "INV-0042",
  status: "open",
  issueDate: "2026-12-01",
  dueDate: "2026-12-31",
  currency: "USD",
  from: { name: "Example Studio Ltd", address: ["1 Sample Street", "Anytown, 00000"], email: "billing@example.com", taxId: "TAX-000000" },
  to: { name: "Acme Demo Inc.", address: ["99 Placeholder Avenue", "Testville, 11111"], email: "accounts@acme.example" },
  items: [
    { id: "1", description: "Design system audit", detail: "Review of 42 components", quantity: 1, unitPrice: 2400, taxRate: 10 },
    { id: "2", description: "Implementation", detail: "Hourly, December", quantity: 32.5, unitPrice: 95, taxRate: 10 },
    { id: "3", description: "Priority support", detail: "1 month", quantity: 1, unitPrice: 299 },
  ],
  discount: { label: "Loyalty discount", amount: 150 },
  payment: <>Bank transfer to the account on file, quoting <span dir="ltr">INV-0042</span>.</>,
  notes: "Thank you for your business.",
  terms: "Payment is due within 30 days. Late payments may incur a fee.",
};

export default function InvoicePageDemo() {
  return (
    <div className="flex flex-col divide-y divide-border">
      <InvoicePage invoice={invoice} onPay={() => sleep(900)} onDownload={() => {}} />
      <InvoicePage invoice={{ ...invoice, number: "INV-0041", status: "paid", paidAt: "2026-11-20", issueDate: "2026-11-01", dueDate: "2026-11-30" }} onDownload={() => {}} />
    </div>
  );
}
