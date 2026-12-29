"use client";

import * as React from "react";
import { OtpField, PasswordField, TagsInput, TextField, Textarea, type OtpSkin } from "./index";
import type { FieldSkin } from "@/components/ui/field";

const SKINS: FieldSkin[] = ["default", "filled", "underline", "glass", "brutal", "editorial", "terminal", "soft"];
const OTP_SKINS: OtpSkin[] = ["boxes", "underline", "pill", "split", "terminal", "hanko"];

function Chips<T extends string>({ items, value, onChange, label }: { items: T[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="flex flex-wrap justify-center gap-1" role="radiogroup" aria-label={label}>
      {items.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={value === s} onClick={() => onChange(s)} className="h-7 rounded-md px-2.5 text-xs text-muted-foreground aria-checked:bg-accent aria-checked:text-foreground">
          {s}
        </button>
      ))}
    </div>
  );
}

function OtpDemo() {
  const [skin, setSkin] = React.useState<OtpSkin>("boxes");
  const [state, setState] = React.useState<"idle" | "loading" | "error" | "success">("idle");
  const [v, setV] = React.useState("");
  return (
    <div className="flex flex-col items-center gap-4">
      <Chips items={OTP_SKINS} value={skin} onChange={setSkin} label="Code skin" />
      <OtpField
        skin={skin}
        groups={[3, 3]}
        value={v}
        onValueChange={(n) => (setV(n), setState("idle"))}
        description="123456 succeeds; anything else fails. Try pasting."
        loading={state === "loading"}
        success={state === "success"}
        error={state === "error" ? "That code didn't work. Check it and try again." : null}
        onComplete={(code) => {
          setState("loading");
          setTimeout(() => setState(code === "123456" ? "success" : "error"), 900);
        }}
      />
      <button type="button" className="text-xs underline" onClick={() => (setV(""), setState("idle"))}>
        Reset code
      </button>
    </div>
  );
}

export default function InputsDemo() {
  const [skin, setSkin] = React.useState<FieldSkin>("default");
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-10 p-6">
      <section className="flex flex-col gap-4">
        <Chips items={SKINS} value={skin} onChange={setSkin} label="Skin" />
        <TextField skin={skin} label="Full name" floating clearable autoComplete="name" />
        <TextField skin={skin} label="Website" prefix={<span className="text-xs">https://</span>} placeholder="example.com" validate={(v) => (v && !v.includes(".") ? "Enter a domain, like example.com." : null)} />
        <TextField skin={skin} label="Amount" inputMode="decimal" prefix="$" suffix={<span className="text-xs">AUD</span>} className="[&_input]:tabular-nums" />
        <PasswordField skin={skin} />
        <Textarea skin={skin} label="Message" maxChars={140} submitOnModEnter placeholder="⌘/Ctrl + Enter to send" />
        <TagsInput skin={skin} label="Invite by email" defaultValue={["ada@example.com"]} placeholder="Type, press Enter, or paste a list" validateTag={(t) => (t.includes("@") ? null : `“${t}” isn't an email address.`)} />
        <TextField skin={skin} label="Read only" defaultValue="Locked value" readOnly />
        <TextField skin={skin} label="Disabled" defaultValue="Unavailable" disabled />
      </section>
      <OtpDemo />
    </div>
  );
}
