"use client";

import { FintechOverview } from "./index";

const day = 86400000;
const ago = (n: number) => new Date(Date.now() - n * day);

export default function FintechOverviewDemo() {
  return (
    <FintechOverview
      title="Overview"
      balance={{ total: 48210.55, change: 4.8 }}
      accounts={[
        { id: "chk", name: "Checking", type: "Everyday", mask: "4242", balance: 12480.2, series: [9.1, 9.8, 9.4, 10.6, 11.2, 10.9, 12.5] },
        { id: "sav", name: "Savings", type: "High yield", mask: "9031", balance: 28930.35, series: [24, 24.6, 25.1, 26.4, 27.2, 27.9, 28.9] },
        { id: "inv", name: "Investments", type: "Brokerage", mask: "7710", balance: 6800, series: [7.4, 7.1, 7.6, 7.2, 6.9, 7.0, 6.8] },
      ]}
      cashflow={[
        { label: "Jul", income: 5200, spend: 3900 },
        { label: "Aug", income: 5200, spend: 4300 },
        { label: "Sep", income: 5600, spend: 3600 },
        { label: "Oct", income: 5200, spend: 4700 },
        { label: "Nov", income: 6100, spend: 4100 },
        { label: "Dec", income: 5200, spend: 2800 },
      ]}
      spending={[
        { label: "Housing", value: 1800 },
        { label: "Food", value: 720 },
        { label: "Transport", value: 340 },
        { label: "Shopping", value: 560 },
        { label: "Other", value: 280 },
      ]}
      transactions={[
        { id: "1", merchant: "Northwind Payroll", category: "Income", date: ago(1), amount: 2600 },
        { id: "2", merchant: "Corner Market", category: "Groceries", date: ago(1), amount: -64.18 },
        { id: "3", merchant: "City Transit", category: "Transport", date: ago(2), amount: -22.5, pending: true },
        { id: "4", merchant: "Lakeside Apartments", category: "Housing", date: ago(4), amount: -1800 },
        { id: "5", merchant: "Bean & Leaf", category: "Coffee", date: ago(5), amount: -6.4 },
      ]}
      onSelectAccount={() => {}}
      onSelectTransaction={() => {}}
      actions={
        <button type="button" className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          Transfer
        </button>
      }
    />
  );
}
