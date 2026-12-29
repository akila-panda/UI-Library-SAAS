import { expect, test } from "@playwright/test";

const url = "/docs/pro/testimonials-video";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect((await request.get("/r/testimonials-video.json")).ok()).toBeTruthy();
});

test("play swaps in a video and focuses it", async ({ page }) => {
  await page.goto(url);
  const first = page.getByRole("button", { name: /Play video testimonial from Amara/ }).first();
  await first.click();
  await expect(page.locator("video").first()).toBeFocused();
  await page.getByRole("button", { name: /Play video testimonial from Diego/ }).first().click();
  await expect(page.locator("video")).toHaveCount(1);
});

test("reduced motion: content does not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h = page.getByRole("heading", { level: 2 }).first();
  await expect(h).toBeVisible();
  await page.waitForTimeout(400);
  const a = await h.boundingBox();
  await page.waitForTimeout(300);
  expect(await h.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
