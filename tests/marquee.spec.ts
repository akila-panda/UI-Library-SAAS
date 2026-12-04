import { expect, test } from "@playwright/test";

const url = "/docs/components/marquee";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByText("Northwind").first()).toBeVisible();
  expect((await request.get("/r/marquee.json")).ok()).toBeTruthy();
});

test("reduced motion: static row, no duplicates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("[inert]")).toHaveCount(0);
  await expect(page.locator(".ui-mq-track")).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
