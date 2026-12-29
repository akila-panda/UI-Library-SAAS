import { expect, test } from "@playwright/test";

const url = "/docs/pro/cta-split-image";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Ready to ship/ })).toBeVisible();
  expect((await request.get("/r/cta-split-image.json")).ok()).toBeTruthy();
});

test("image has alt text and actions are links", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("img", { name: /gradient illustration/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Get started" }).first()).toBeVisible();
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
