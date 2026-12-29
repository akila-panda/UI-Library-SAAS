import { expect, test } from "@playwright/test";

const url = "/docs/pro/cta-app-download";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Take your whole workspace/ })).toBeVisible();
  expect((await request.get("/r/cta-app-download.json")).ok()).toBeTruthy();
});

test("store links and rating are exposed", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("link", { name: /App Store/ }).first()).toHaveAttribute("href", /.+/);
  await expect(page.getByRole("img", { name: "4.8 out of 5" })).toBeVisible();
  await expect(page.getByRole("img", { name: "App preview" }).first()).toBeVisible();
});

test("reduced motion: heading settles without movement", async ({ page }) => {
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
