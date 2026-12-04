import { expect, test } from "@playwright/test";

const url = "/docs/components/confetti";

test("renders, fires a burst, registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Celebrate" });
  await expect(btn).toBeVisible();
  await btn.click();
  await expect(page.locator("canvas").first()).toBeAttached();
  expect((await request.get("/r/confetti.json")).ok()).toBeTruthy();
});

test("reduced motion: no burst", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Celebrate" }).click();
  await page.waitForTimeout(400);
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
