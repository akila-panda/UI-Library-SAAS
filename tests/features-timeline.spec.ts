import { expect, test } from "@playwright/test";

const url = "/docs/components/features-timeline";
const items = "[data-slot=timeline-item]";

test("renders an ordered list of steps; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator("ol").first().locator(items)).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Connect your data" })).toBeVisible();
  expect((await request.get("/r/features-timeline.json")).ok()).toBeTruthy();
});

test("an item becomes active when scrolled into view", async ({ page }) => {
  await page.goto(url);
  const last = page.locator(items).nth(4);
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveAttribute("data-active", "true");
});

test("reduced motion: nothing moves and the line is already filled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const first = page.locator(items).first();
  const fill = first.locator("span.origin-top");
  const scale = await fill.evaluate((el) => getComputedStyle(el).scale);
  expect(scale === "none" || scale === "1" || scale === "1 1").toBe(true);
  const translate = await first.locator("div").last().evaluate((el) => getComputedStyle(el).translate);
  expect(translate === "none" || translate.startsWith("0px")).toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(items).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
