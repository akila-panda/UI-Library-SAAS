"use client";

import { OrderHistory, type Order } from "./index";

const orders: Order[] = [
  {
    id: "o1", number: "#10482", date: "2026-12-12", status: "shipped", total: 148.5,
    items: [
      { id: "i1", name: "Linen overshirt", variant: "Sage, M", quantity: 1, price: 98.5 },
      { id: "i2", name: "Canvas tote", variant: "Natural", quantity: 2, price: 25 },
    ],
    shipping: { address: ["Maya Okafor", "14 Harbour Lane", "Colombo 03"], method: "Express, 2 to 3 days" },
    tracking: {
      carrier: "Swiftline", trackingNumber: "SL 4821 9930",
      steps: [
        { label: "Order placed", date: "2026-12-12", done: true },
        { label: "Packed", date: "2026-12-13", done: true },
        { label: "Out for delivery", done: false },
        { label: "Delivered", done: false },
      ],
    },
  },
  {
    id: "o2", number: "#10311", date: "2026-11-20", status: "delivered", total: 64,
    items: [{ id: "i3", name: "Ceramic pour-over set", quantity: 1, price: 64 }],
    shipping: { address: ["Maya Okafor", "14 Harbour Lane", "Colombo 03"] },
  },
  {
    id: "o3", number: "#10207", date: "2026-11-02", status: "delivered", total: 212,
    items: [
      { id: "i4", name: "Merino throw", variant: "Charcoal", quantity: 1, price: 140 },
      { id: "i5", name: "Wool socks", quantity: 3, price: 24 },
    ],
  },
  {
    id: "o4", number: "#10150", date: "2026-10-18", status: "cancelled", total: 39,
    items: [{ id: "i6", name: "Desk lamp", variant: "Brass", quantity: 1, price: 39 }],
  },
  {
    id: "o5", number: "#10098", date: "2026-10-04", status: "delivered", total: 87.25,
    items: [{ id: "i7", name: "Notebook set", quantity: 5, price: 17.45 }],
  },
  {
    id: "o6", number: "#10012", date: "2026-09-15", status: "delivered", total: 120,
    items: [{ id: "i8", name: "Trail running cap", quantity: 2, price: 60 }],
  },
];

export default function OrderHistoryDemo() {
  return (
    <OrderHistory
      orders={orders}
      pageSize={4}
      description="Track, review and reorder past purchases."
      defaultExpandedId="o1"
      onReorder={(o) => console.log("reorder", o.number)}
      onTrack={(o) => console.log("track", o.number)}
      onInvoice={(o) => console.log("invoice", o.number)}
    />
  );
}
