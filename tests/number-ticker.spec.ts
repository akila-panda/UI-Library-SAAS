import { expect, test } from "@playwright/test";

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
