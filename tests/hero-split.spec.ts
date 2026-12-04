import { expect, test } from "@playwright/test";

const url = "/docs/components/hero-split";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1, name: /Ship the interface/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Get started" }).first()).toBeVisible();
  expect((await request.get("/r/hero-split.json")).ok()).toBeTruthy();
});

test("reduced motion: headline settles without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h1 = page.getByRole("heading", { level: 1 }).first();
  await expect(h1).toBeVisible();
  await page.waitForTimeout(400);
  const a = await h1.boundingBox();
  await page.waitForTimeout(300);
  expect(await h1.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow, dashboard visible", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("img", { name: "Product dashboard preview" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
