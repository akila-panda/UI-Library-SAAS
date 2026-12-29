"use client";

import * as React from "react";
import { ProductDetail, type ProductImage } from "./index";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Self-contained placeholder art so the demo needs no network. */
const art = (hue: number, label: string, tilt = 0) =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 55% 82%)"/><stop offset="1" stop-color="hsl(${hue + 30} 50% 62%)"/></linearGradient></defs><rect width="800" height="800" fill="url(#g)"/><g transform="rotate(${tilt} 400 400)"><rect x="220" y="170" width="360" height="460" rx="36" fill="hsl(${hue} 40% 96%)" opacity=".9"/><circle cx="400" cy="330" r="70" fill="hsl(${hue} 50% 70%)"/><rect x="290" y="450" width="220" height="22" rx="11" fill="hsl(${hue} 40% 75%)"/><rect x="320" y="495" width="160" height="16" rx="8" fill="hsl(${hue} 40% 80%)"/></g><text x="400" y="725" text-anchor="middle" font-family="sans-serif" font-size="34" fill="hsl(${hue} 40% 25%)">${label}</text></svg>`,
  );

const images: ProductImage[] = [
  { src: art(150, "Sage, front"), alt: "Sage tote, front view", optionValue: "sage" },
  { src: art(150, "Sage, side", 8), alt: "Sage tote, side view", optionValue: "sage" },
  { src: art(25, "Clay, front"), alt: "Clay tote, front view", optionValue: "clay" },
  { src: art(215, "Ink, front"), alt: "Ink tote, front view", optionValue: "ink" },
  { src: art(150, "Detail", -6), alt: "Close-up of the stitching" },
];

export default function ProductDetailDemo() {
  const [wish, setWish] = React.useState(false);
  return (
    <ProductDetail
      breadcrumbs={[{ label: "Shop", href: "#shop" }, { label: "Bags", href: "#bags" }, { label: "Everyday tote" }]}
      badge="New season"
      name="Everyday tote"
      price="$68.00"
      compareAt="$85.00"
      rating={{ value: 4.6, count: 128 }}
      onReviewsClick={() => {}}
      description="A roomy, structured tote in heavyweight organic canvas with a padded laptop sleeve and a zip pocket."
      highlights={["Fits a 16-inch laptop", "Water-resistant lining", "Made from 100% organic cotton"]}
      images={images}
      options={[
        {
          id: "colour",
          label: "Colour",
          kind: "swatch",
          values: [
            { value: "sage", label: "Sage", color: "hsl(150 40% 62%)" },
            { value: "clay", label: "Clay", color: "hsl(25 55% 62%)" },
            { value: "ink", label: "Ink", color: "hsl(215 35% 32%)", disabled: true },
          ],
        },
        {
          id: "size",
          label: "Size",
          kind: "size",
          values: [
            { value: "s", label: "S" },
            { value: "m", label: "M" },
            { value: "l", label: "L", disabled: true },
          ],
        },
      ]}
      stock={4}
      sections={[
        { id: "details", title: "Details", content: "Heavyweight 14 oz canvas, reinforced handles, interior key clip, brass hardware. Spot clean or machine wash cold." },
        { id: "shipping", title: "Shipping & returns", content: "Free standard shipping over $50. Returns accepted within 30 days in original condition." },
        { id: "care", title: "Care", content: "Wash cold, line dry. Do not bleach. Iron on low heat if needed." },
      ]}
      defaultSection="details"
      wishlisted={wish}
      onWishlistChange={setWish}
      note="Order within 3 hours for dispatch today."
      onAddToCart={async (sel) => {
        await wait(700);
        if (sel.options.size === "s" && sel.quantity > 2) throw new Error("Only 2 of that size are available right now.");
      }}
    />
  );
}
