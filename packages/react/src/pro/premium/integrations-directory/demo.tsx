"use client";

import * as React from "react";
import { IntegrationsDirectory, type Integration } from "./index";

const integrations: Integration[] = [
  { id: "relay", name: "Relay", category: "Messaging", description: "Send alerts and daily digests to your team chat.", href: "#relay", badge: "Popular" },
  { id: "paperplane", name: "Paperplane", category: "Messaging", description: "Transactional email and templates with delivery tracking.", href: "#paperplane" },
  { id: "stackbase", name: "Stackbase", category: "Data", description: "Sync records to a managed database in near real time.", href: "#stackbase" },
  { id: "lakehouse", name: "Lakehouse", category: "Data", description: "Stream events into your warehouse for analysis and long-term storage.", href: "#lakehouse", badge: "New" },
  { id: "ledgerly", name: "Ledgerly", category: "Finance", description: "Create invoices and reconcile payments automatically.", href: "#ledgerly" },
  { id: "tallyho", name: "Tallyho", category: "Finance", description: "Push subscription revenue to your accounting tool.", href: "#tallyho" },
  { id: "keyring", name: "Keyring", category: "Security", description: "Single sign-on and automated user provisioning.", href: "#keyring" },
  { id: "watchtower", name: "Watchtower", category: "Security", description: "Forward audit events to your security monitoring.", href: "#watchtower" },
  { id: "boardwalk", name: "Boardwalk", category: "Productivity", description: "Turn any item into a task on your team's board.", href: "#boardwalk" },
  { id: "datebook", name: "Datebook", category: "Productivity", description: "Show deadlines and milestones on a shared calendar.", href: "#datebook" },
  { id: "hookline", name: "Hookline", category: "Developer", description: "Receive webhooks and replay failed deliveries.", href: "#hookline" },
  { id: "sandcastle", name: "Sandcastle", category: "Developer", description: "Spin up a sandbox workspace for every pull request.", href: "#sandcastle" },
];

export default function IntegrationsDirectoryDemo() {
  const [ids, setIds] = React.useState(["relay"]);
  return (
    <IntegrationsDirectory
      title="Integrations"
      description="Connect your workspace to the tools your team already uses."
      integrations={integrations}
      connectedIds={ids}
      onConnectedChange={setIds}
    />
  );
}
