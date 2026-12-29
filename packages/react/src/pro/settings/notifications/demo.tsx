"use client";

import * as React from "react";
import { SettingsNotifications, type NotificationGroup, type NotificationValue } from "./index";

const channels = [
  { id: "email", label: "Email" },
  { id: "push", label: "Push" },
  { id: "app", label: "In-app" },
];

const groups: NotificationGroup[] = [
  {
    id: "activity",
    title: "Activity",
    description: "Things that happen in your workspace.",
    items: [
      { id: "mentions", label: "Mentions", description: "Someone @mentions you." },
      { id: "comments", label: "Comments", description: "New replies on items you follow." },
      { id: "assigned", label: "Assigned to you", description: "An item is assigned to you." },
    ],
  },
  {
    id: "account",
    title: "Account",
    description: "Important messages about your account.",
    items: [
      { id: "security", label: "Security alerts", description: "New sign-ins and password changes.", channels: ["email", "app"] },
      { id: "billing", label: "Billing", description: "Invoices and failed payments.", channels: ["email"] },
      { id: "product", label: "Product news", description: "New features and tips, once a month." },
    ],
  },
];

const initial: NotificationValue = {
  mentions: { email: true, push: true, app: true },
  comments: { email: false, push: true, app: true },
  assigned: { email: true, push: false, app: true },
  security: { email: true, app: true },
  billing: { email: true },
  product: { email: false, push: false, app: false },
};

export default function SettingsNotificationsDemo() {
  const [saved, setSaved] = React.useState(initial);
  return (
    <SettingsNotifications
      title="Notifications"
      description="Choose how you want to hear about things."
      channels={channels}
      groups={groups}
      value={saved}
      onSave={async (next) => {
        await new Promise((r) => setTimeout(r, 600));
        setSaved(next);
      }}
    />
  );
}
