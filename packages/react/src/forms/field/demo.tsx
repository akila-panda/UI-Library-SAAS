"use client";

import * as React from "react";
import { Form, FeedbackProvider } from "./index";
import { TextField, PasswordField } from "@/components/ui/inputs";
import { Checkbox, Switch } from "@/components/ui/controls";

const taken = ["admin", "root", "test"];

export default function FieldDemo() {
  const [saved, setSaved] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState(false);
  return (
    <FeedbackProvider haptics={feedback} sound={feedback}>
      <div className="mx-auto w-full max-w-sm p-6">
        <Form
          draftKey="demo-signup"
          onSubmit={async (data) => {
            await new Promise((r) => setTimeout(r, 700));
            const errs: Record<string, string> = {};
            if (!String(data.get("email") ?? "").includes("@")) errs.email = "Enter an email address, like name@example.com.";
            if (String(data.get("password") ?? "").length < 12) errs.password = "Password must be at least 12 characters.";
            if (!data.get("terms")) errs.terms = "Accept the terms to continue.";
            if (!Object.keys(errs).length) setSaved(String(data.get("username")));
            return errs;
          }}
        >
          {({ submitting }) => (
            <>
              <TextField
                name="username"
                label="Username"
                floating
                clearable
                maxChars={20}
                required
                description="Try admin to see async validation."
                validate={async (v) => {
                  await new Promise((r) => setTimeout(r, 500));
                  return taken.includes(v.toLowerCase()) ? `“${v}” is taken.` : null;
                }}
              />
              <TextField name="email" type="email" label="Email" autoComplete="email" required validate={(v) => (v && !v.includes("@") ? "Enter an email address, like name@example.com." : null)} />
              <PasswordField
                name="password"
                mode="new-password"
                generate
                rules={[
                  { label: "At least 12 characters", test: (v) => v.length >= 12 },
                  { label: "Not only letters", test: (v) => /[^a-zA-Z]/.test(v) },
                ]}
              />
              <Checkbox name="terms" label="I accept the terms" description="We never share your email." />
              <Switch label="Haptics and sound" description="Opt-in feedback on supported devices." checked={feedback} onCheckedChange={setFeedback} />
              <button type="submit" disabled={submitting} className="h-10 rounded-lg bg-primary text-sm font-medium text-primary-foreground transition-opacity disabled:opacity-60">
                {submitting ? "Creating account…" : "Create account"}
              </button>
              {saved && (
                <p role="status" className="text-center text-sm text-muted-foreground">
                  Welcome, {saved}.
                </p>
              )}
            </>
          )}
        </Form>
      </div>
    </FeedbackProvider>
  );
}
