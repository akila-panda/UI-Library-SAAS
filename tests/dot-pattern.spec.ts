import { expect, test } from "@playwright/test";

const url = "/docs/components/dot-pattern";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator("svg[aria-hidden='true'] pattern").first()).toBeAttached();
  expect((await request.get("/r/dot-pattern.json")).ok()).toBeTruthy();
});

test("reduced motion: no glow circles", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("svg[aria-hidden='true'] circle.fill-primary, svg g.fill-primary circle")).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
