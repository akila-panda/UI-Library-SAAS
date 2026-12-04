import { expect, test } from "@playwright/test";

const url = "/docs/components/border-beam";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Default" })).toBeVisible();
  await expect(page.locator(".ui-bb-layer").first()).toBeAttached();
  expect((await request.get("/r/border-beam.json")).ok()).toBeTruthy();
});

test("reduced motion: static border, no rotating layer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator(".ui-bb-layer")).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
