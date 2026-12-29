"use client";

import * as React from "react";
import { SettingsApiKeys, type ApiKey } from "./index";

const scopes = [
  { id: "read", label: "Read", description: "List and fetch resources." },
  { id: "write", label: "Write", description: "Create, update and delete resources." },
  { id: "webhooks", label: "Webhooks", description: "Manage webhook endpoints." },
];

const start: ApiKey[] = [
  { id: "k1", name: "Production server", prefix: "sk_live_", last4: "9f3a", createdAt: "2026-08-14", lastUsedAt: "2026-12-12", scopes: ["read", "write"] },
  { id: "k2", name: "CI pipeline", prefix: "sk_live_", last4: "c71e", createdAt: "2026-10-02", lastUsedAt: null, scopes: ["read"] },
];

const randomKey = () =>
  "sk_live_" + Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");

export default function SettingsApiKeysDemo() {
  const [keys, setKeys] = React.useState(start);
  return (
    <SettingsApiKeys
      title="API keys"
      description="Use keys to call the API from your own servers. Keep them secret."
      keys={keys}
      scopes={scopes}
      maxKeys={5}
      onCreate={async ({ name, scopes }) => {
        await new Promise((r) => setTimeout(r, 500));
        const key = randomKey();
        const id = crypto.randomUUID();
        setKeys((k) => [{ id, name, prefix: "sk_live_", last4: key.slice(-4), createdAt: new Date(), lastUsedAt: null, scopes }, ...k]);
        return { id, key };
      }}
      onRevoke={async (id) => {
        await new Promise((r) => setTimeout(r, 500));
        setKeys((k) => k.filter((x) => x.id !== id));
      }}
    />
  );
}
