"use client";

import { AuthPage } from "./index";

const providers = [
  { id: "google", label: "Google", icon: <span className="text-xs font-semibold">G</span> },
  { id: "github", label: "GitHub", icon: <span className="text-xs font-semibold">GH</span> },
];

const wait = async () => {
  await new Promise((r) => setTimeout(r, 800));
};

export default function AuthDemo() {
  return (
    <div className="divide-y divide-border">
      <AuthPage
        providers={providers}
        logo={<span className="text-lg font-semibold tracking-tight">Acme</span>}
        onOAuth={(id) => console.log("oauth", id)}
        onLogin={wait}
        onSignup={wait}
      />
      <AuthPage
        variant="split"
        defaultMode="signup"
        providers={providers}
        visual={
          <figure className="relative z-10 flex flex-col gap-4">
            <blockquote className="text-2xl font-medium leading-snug">“We shipped our redesign in a week.”</blockquote>
            <figcaption className="text-sm opacity-80">Priya N., Head of Product</figcaption>
          </figure>
        }
        onLogin={wait}
        onSignup={wait}
      />
    </div>
  );
}
