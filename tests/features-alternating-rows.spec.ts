import { expect, test } from "@playwright/test";

const url = "/docs/components/features-alternating-rows";
const rows = "[data-slot=feature-row]";

test("renders every row with a heading and visual; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator(rows)).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "See what changed, the moment it changes" })).toBeVisible();
  await expect(page.locator("[data-slot=feature-visual]").first()).toBeVisible();
  expect((await request.get("/r/features-alternating-rows.json")).ok()).toBeTruthy();
});

test("rows alternate sides on desktop", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari");
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  const side = async (i: number) => {
    const row = page.locator(rows).nth(i);
    await row.scrollIntoViewIfNeeded();
    await expect(row.locator("[data-slot=feature-visual]")).toHaveAttribute("data-reveal", /shown|idle/);
    const [text, visual] = await Promise.all([row.locator("h3").boundingBox(), row.locator("[data-slot=feature-visual]").boundingBox()]);
    return text!.x < visual!.x ? "text-first" : "visual-first";
  };
  expect(await side(0)).toBe("text-first");
  expect(await side(1)).toBe("visual-first");
});

test("reduced motion: reveal never moves content", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const last = page.locator(rows).last();
  await last.scrollIntoViewIfNeeded();
  const visual = last.locator("[data-slot=feature-visual]");
  await expect(visual).toHaveAttribute("data-reveal", "shown");
  const translate = await visual.evaluate((el) => getComputedStyle(el).translate);
  expect(translate === "none" || translate.startsWith("0px")).toBe(true);
});

test("mobile viewport: stacked, no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(rows).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
