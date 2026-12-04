"use client";

import * as React from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "./index";

interface Payment {
  id: string;
  customer: string;
  status: "paid" | "pending" | "failed";
  amount: number;
  date: string;
}

const names = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson", "Linus Torvalds", "Margaret Hamilton", "Dennis Ritchie", "Barbara Liskov"];
const statuses: Payment["status"][] = ["paid", "pending", "failed", "paid"];
const data: Payment[] = Array.from({ length: 24 }, (_, i) => ({
  id: `INV-${1001 + i}`,
  customer: names[i % names.length],
  status: statuses[(i * 3) % statuses.length],
  amount: 120 + ((i * 457) % 2400),
  date: new Date(Date.UTC(2026, 10, 28 - i)).toISOString().slice(0, 10),
}));

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const columns: ColumnDef<Payment>[] = [
  { accessorKey: "id", header: "Invoice", cell: ({ getValue }) => <span className="font-medium tabular-nums">{getValue<string>()}</span> },
  { accessorKey: "customer", header: "Customer" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ getValue }) => {
      const s = getValue<Payment["status"]>();
      const dot = s === "paid" ? "bg-chart-3" : s === "pending" ? "bg-chart-4" : "bg-destructive";
      return (
        <span className="inline-flex items-center gap-2 capitalize">
          <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
          {s}
        </span>
      );
    },
  },
  { accessorKey: "amount", header: "Amount", cell: ({ getValue }) => <span className="tabular-nums">{money.format(getValue<number>())}</span> },
  { accessorKey: "date", header: "Date", cell: ({ getValue }) => <span className="tabular-nums text-muted-foreground">{getValue<string>()}</span> },
];

export default function DataTableDemo() {
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => {
    const id = window.setTimeout(() => setLoading(false), 1200);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <div className="mx-auto grid max-w-4xl gap-10 p-8">
      <DataTable columns={columns} data={data} rowSelection pageSize={6} csvFilename="payments.csv" />
      <DataTable
        columns={columns}
        data={loading ? [] : data.slice(0, 5)}
        loading={loading}
        density="compact"
        pagination={false}
        filtering={false}
        columnVisibility={false}
        exportCsv={false}
        emptyState="No payments yet."
      />
    </div>
  );
}
