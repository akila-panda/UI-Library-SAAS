"use client";

import { NotificationCentre, type NotificationItem } from "./index";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60000);

const notifications: NotificationItem[] = [
  { id: "n1", type: "info", title: "Maya mentioned you in Roadmap Q1", body: "“Can you review the pricing section before Friday?”", time: ago(4) },
  { id: "n2", type: "success", title: "Deploy finished", body: "acme-web is live on production.", time: ago(38) },
  { id: "n3", type: "warning", title: "Storage almost full", body: "You've used 92% of your 50 GB plan.", time: ago(95), actions: [{ id: "upgrade", label: "Upgrade" }, { id: "later", label: "Remind me later" }] },
  { id: "n4", type: "info", title: "Sam invited you to Design System", time: ago(60 * 26), read: true, actions: [{ id: "accept", label: "Accept" }, { id: "decline", label: "Decline" }] },
  { id: "n5", type: "error", title: "Payment failed", body: "We couldn't charge the card ending 4242.", time: ago(60 * 30), read: true },
  { id: "n6", type: "success", title: "Weekly report is ready", time: ago(60 * 24 * 4), read: true },
];

export default function NotificationDemo() {
  return (
    <div className="flex min-h-[28rem] justify-end p-6">
      <NotificationCentre
        notifications={notifications}
        onMarkRead={(id, read) => console.log("read", id, read)}
        onDismiss={(id) => console.log("dismiss", id)}
        onAction={(n, action) => console.log("action", n.id, action)}
      />
    </div>
  );
}

export function NotificationInlineDemo() {
  return (
    <div className="mx-auto max-w-lg p-6">
      <NotificationCentre variant="inline" notifications={notifications} maxHeight={360} />
    </div>
  );
}
