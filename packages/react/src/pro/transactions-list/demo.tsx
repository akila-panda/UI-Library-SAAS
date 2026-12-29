"use client";

import { TransactionsList, type Transaction } from "./index";

const at = (daysAgo: number, h: number, m = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(h, m, 0, 0);
  return d;
};

const transactions: Transaction[] = [
  { id: "t1", name: "Stripe payout", amount: 4820.5, date: at(0, 9, 12), category: "Income", method: "Bank transfer", reference: "PO-84721", note: "Weekly settlement" },
  { id: "t2", name: "Blue Bottle Coffee", amount: -6.75, date: at(0, 8, 41), category: "Food", method: "Visa •• 4242", reference: "TX-90311" },
  { id: "t3", name: "AWS", amount: -312.4, date: at(1, 14, 5), category: "Software", status: "pending", method: "Visa •• 4242", reference: "TX-90102" },
  { id: "t4", name: "Figma", amount: -45, date: at(1, 11, 30), category: "Software", method: "Visa •• 4242", reference: "TX-90077" },
  { id: "t5", name: "Client invoice #1042", amount: 2200, date: at(2, 16, 20), category: "Income", method: "ACH", reference: "INV-1042" },
  { id: "t6", name: "WeWork", amount: -480, date: at(3, 10, 0), category: "Office", method: "Direct debit", reference: "DD-5531", note: "Monthly desk" },
  { id: "t7", name: "Delta Air Lines", amount: -389.2, date: at(3, 7, 48), category: "Travel", status: "failed", method: "Visa •• 1881", reference: "TX-89912", note: "Card declined" },
  { id: "t8", name: "Notion", amount: -16, date: at(5, 13, 15), category: "Software", method: "Visa •• 4242", reference: "TX-89700" },
  { id: "t9", name: "Refund from Apple", amount: 129, date: at(5, 9, 3), category: "Refund", method: "Original payment", reference: "RF-2210" },
  { id: "t10", name: "Uber", amount: -23.4, date: at(6, 22, 10), category: "Travel", method: "Visa •• 4242", reference: "TX-89611" },
  { id: "t11", name: "Gym membership", amount: -59, date: at(7, 6, 30), category: "Health", method: "Direct debit", reference: "DD-5490" },
  { id: "t12", name: "Freelance design", amount: 950, date: at(8, 17, 45), category: "Income", method: "PayPal", reference: "PP-3302" },
];

export default function TransactionsDemo() {
  return (
    <div className="mx-auto max-w-3xl p-4 sm:p-6">
      <TransactionsList title="Transactions" description="Everything in and out of your business account." transactions={transactions} pageSize={8}
        onTransactionClick={(t) => console.log("open", t.id)} />
    </div>
  );
}
