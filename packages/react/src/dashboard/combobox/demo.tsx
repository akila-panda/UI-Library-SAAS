"use client";

import * as React from "react";
import { Combobox, type ComboboxOption } from "./index";

const dot = (c: string) => <span className="size-2 rounded-full" style={{ background: c }} aria-hidden />;

const frameworks: ComboboxOption[] = [
  { label: "Next.js", value: "next", group: "React" },
  { label: "Remix", value: "remix", group: "React" },
  { label: "Astro", value: "astro", group: "Content" },
  { label: "SvelteKit", value: "sveltekit", group: "Other" },
  { label: "Nuxt", value: "nuxt", group: "Other" },
];

const people: ComboboxOption[] = [
  { label: "Amara Okafor", value: "amara", icon: dot("var(--chart-1)") },
  { label: "Diego Marín", value: "diego", icon: dot("var(--chart-2)") },
  { label: "Hana Sato", value: "hana", icon: dot("var(--chart-3)") },
  { label: "Lena Fischer", value: "lena", icon: dot("var(--chart-4)") },
  { label: "Priya Nair", value: "priya", icon: dot("var(--chart-5)") },
];

const cities = ["Colombo", "Kandy", "Galle", "Jaffna", "Negombo", "Matara", "Trincomalee", "Anuradhapura"];
const searchCities = (q: string): Promise<ComboboxOption[]> =>
  new Promise((resolve) =>
    setTimeout(
      () => resolve(cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())).map((c) => ({ label: c, value: c.toLowerCase() }))),
      400,
    ),
  );

export default function ComboboxDemo() {
  return (
    <div className="mx-auto grid w-full max-w-md gap-8 p-8">
      <label className="grid gap-2 text-sm font-medium">
        Framework
        <Combobox options={frameworks} placeholder="Pick a framework" defaultValue={["next"]} />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Assignees
        <Combobox multiple options={people} maxDisplay={2} placeholder="Add people" defaultValue={["amara", "diego", "hana"]} />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        Tags
        <Combobox multiple creatable options={[{ label: "Design", value: "design" }, { label: "Bug", value: "bug" }]} placeholder="Add tags" />
      </label>
      <label className="grid gap-2 text-sm font-medium">
        City (async)
        <Combobox async={searchCities} placeholder="Search cities" />
      </label>
    </div>
  );
}
