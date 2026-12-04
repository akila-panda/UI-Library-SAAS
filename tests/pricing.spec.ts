import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/pricing";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Simple pricing/ })).toBeVisible();
  await expect(page.getByRole("radio", { name: "Yearly" }).first()).toBeAttached();
  expect((await request.get("/r/pricing.json")).ok()).toBeTruthy();
});

test("switching billing updates prices (reduced motion: instantly, no movement)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const section = page.locator("section").first();
  await expect(section.getByRole("img", { name: "$29" })).toBeVisible();
  const card = section.getByRole("heading", { name: /^Pro/ }).locator("xpath=ancestor::li[1]");
  const before = await card.boundingBox();
  await hydrated(section.getByRole("radio", { name: /Yearly/ }).first());
  await section.getByText("Yearly").first().click();
  await expect(section.getByRole("img", { name: "$24" })).toBeVisible();
  expect(await card.boundingBox()).toEqual(before);
});

test("keyboard: arrow keys change the billing period", async ({ page }) => {
  await page.goto(url);
  const monthly = page.getByRole("radio", { name: "Monthly" }).first();
  await hydrated(monthly);
  await monthly.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: /Yearly/ }).first()).toBeChecked();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
