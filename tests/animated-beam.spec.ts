import { expect, test } from "@playwright/test";

const url = "/docs/components/animated-beam";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator("svg[aria-hidden='true'] path").first()).toBeAttached();
  await expect(page.getByRole("img", { name: "Email" })).toBeVisible();
  expect((await request.get("/r/animated-beam.json")).ok()).toBeTruthy();
});

test("reduced motion: no moving beam", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("svg[aria-hidden='true'] rect")).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
