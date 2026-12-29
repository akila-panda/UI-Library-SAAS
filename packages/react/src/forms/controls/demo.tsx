"use client";

import * as React from "react";
import { Checkbox, ColorPicker, RadioGroup, Rating, SegmentedControl, Slider, Switch, ToggleGroup, type CheckboxSkin, type SwitchSkin } from "./index";

const CHECK_SKINS: CheckboxSkin[] = ["default", "round", "brutal", "ink", "soft"];
const SWITCH_SKINS: SwitchSkin[] = ["default", "ios", "glass", "brutal", "retro", "hanko"];

const Sun = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
);

const Heading = ({ children }: { children: React.ReactNode }) => <h3 className="text-xs font-medium tracking-wider text-muted-foreground uppercase">{children}</h3>;

export default function ControlsDemo() {
  const [items, setItems] = React.useState([true, false, true]);
  const all = items.every(Boolean) ? true : items.some(Boolean) ? "indeterminate" : false;
  const attempts = React.useRef(0);
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-10 p-6 md:grid-cols-2">
      <section className="flex flex-col gap-3">
        <Heading>Checkbox</Heading>
        <Checkbox label="All notifications" checked={all} onCheckedChange={(v) => setItems(items.map(() => v))} />
        <div className="flex flex-col gap-2 ps-7">
          {["Mentions", "Comments", "Releases"].map((l, i) => (
            <Checkbox key={l} label={l} checked={items[i]} onCheckedChange={(v) => setItems(items.map((x, k) => (k === i ? v : x)))} />
          ))}
        </div>
        <div className="flex flex-wrap gap-4 pt-2">
          {CHECK_SKINS.map((s) => (
            <Checkbox key={s} skin={s} label={s} defaultChecked />
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <Heading>Switch</Heading>
        <Switch label="Theme" icons={[<Moon key="m" />, <Sun key="s" />]} size="lg" defaultChecked />
        <Switch
          label="Save to cloud"
          description="Fails every other time: watch it roll back."
          onCheckedChange={() => new Promise((res, rej) => setTimeout(() => (++attempts.current % 2 ? res(null) : rej(new Error("failed"))), 800))}
        />
        <div className="flex flex-wrap gap-4 pt-2">
          {SWITCH_SKINS.map((s) => (
            <Switch key={s} skin={s} label={s} defaultChecked />
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-3">
        <Heading>Radio</Heading>
        <RadioGroup
          label="Plan"
          variant="card"
          orientation="horizontal"
          defaultValue="pro"
          options={[
            { value: "free", label: "Free", description: "For hobby projects" },
            { value: "pro", label: "Pro", description: "Blocks and templates" },
          ]}
        />
        <RadioGroup
          label="Density"
          variant="list"
          defaultValue="cozy"
          options={[
            { value: "compact", label: "Compact" },
            { value: "cozy", label: "Cozy" },
            { value: "roomy", label: "Roomy" },
          ]}
        />
      </section>
      <section className="flex flex-col items-start gap-4">
        <Heading>Segmented · Toggle group</Heading>
        <SegmentedControl label="View" options={[{ value: "list", label: "List" }, { value: "board", label: "Board" }, { value: "calendar", label: "Calendar" }]} />
        <SegmentedControl label="Range" skin="glass" options={[{ value: "d", label: "Day" }, { value: "w", label: "Week" }, { value: "m", label: "Month" }]} />
        <SegmentedControl label="Section" skin="underline" options={[{ value: "a", label: "Overview" }, { value: "b", label: "Activity" }, { value: "c", label: "Settings" }]} />
        <SegmentedControl label="Size" skin="brutal" size="sm" options={[{ value: "s", label: "S" }, { value: "m", label: "M" }, { value: "l", label: "L" }]} />
        <ToggleGroup
          label="Formatting"
          iconOnly
          defaultValue={["b"]}
          items={[
            { value: "b", label: "Bold", icon: <b className="text-sm">B</b> },
            { value: "i", label: "Italic", icon: <i className="text-sm">I</i> },
            { value: "u", label: "Underline", icon: <u className="text-sm">U</u> },
          ]}
        />
      </section>
      <section className="flex flex-col gap-6">
        <Heading>Slider</Heading>
        <Slider label="Volume" defaultValue={[40]} format={(n) => `${n}%`} />
        <Slider label="Price" defaultValue={[20, 140]} min={0} max={200} step={10} ticks format={(n) => `$${n}`} />
        <Slider label="Weighted feel" feel="weighted" defaultValue={[60]} />
      </section>
      <section className="flex flex-col gap-4">
        <Heading>Rating · Colour</Heading>
        <Rating label="Rate this component" allowHalf defaultValue={3.5} />
        <div className="flex flex-wrap gap-6">
          <Rating label="Love it" shape="heart" defaultValue={2} />
          <Rating label="Mood" shape="emoji" defaultValue={4} />
          <Rating label="Seals" shape="hanko" max={3} defaultValue={1} />
          <Rating label="Dots" shape="dot" defaultValue={3} />
        </div>
        <ColorPicker alpha contrastWith="#0a0a0a" />
      </section>
    </div>
  );
}
