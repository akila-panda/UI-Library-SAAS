import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/number-ticker";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("img", { name: "$12,480" })).toBeVisible();
  expect((await request.get("/r/number-ticker.json")).ok()).toBeTruthy();
});

test("reduced motion: final value shown immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const el = page.getByRole("img", { name: "$12,480" });
  await el.scrollIntoViewIfNeeded();
  await expect(el).toHaveText("$12,480", { timeout: 300 });
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

const live = (page: import("@playwright/test").Page) => page.locator("[data-ticker-live]");

test("value changes animate, flash with an arrow and announce once settled", async ({ page }) => {
  await page.goto(url);
  const button = page.getByRole("button", { name: "Update metrics" });
  await button.scrollIntoViewIfNeeded();
  await expect(page.getByRole("img", { name: "$420" })).toBeVisible();
  await hydrated(button);
  await button.click();
  const balance = page.getByRole("img", { name: "$105" });
  await expect(balance).toHaveText("$105▼");
  await expect(balance.locator("[data-ticker-flash=down]")).toBeAttached();
  await expect(live(page).filter({ hasText: "$105" })).toHaveCount(1);
});

test("odometer shows the new value", async ({ page }) => {
  await page.goto(url);
  const button = page.getByRole("button", { name: "Update metrics" });
  await button.scrollIntoViewIfNeeded();
  await hydrated(button);
  await button.click();
  const orders = page.getByRole("img", { name: "1,417" });
  await expect(orders.locator("[data-ticker-odometer]")).toHaveText("1,417");
});

test("compact format and negative values", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("img", { name: "2.5M" })).toBeVisible();
  const button = page.getByRole("button", { name: "Update metrics" });
  await hydrated(button);
  await button.click();
  await button.click();
  await expect(page.getByRole("img", { name: "-$210" })).toBeVisible();
});
