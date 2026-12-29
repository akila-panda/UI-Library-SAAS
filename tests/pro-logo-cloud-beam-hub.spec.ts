import { expect, test } from "@playwright/test";

const url = "/docs/pro/logo-cloud-beam-hub";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Every tool in/ })).toBeVisible();
  await expect(page.getByRole("list", { name: "Where data comes from" }).getByRole("listitem")).toHaveCount(4);
  await expect(page.getByRole("list", { name: "Where data goes" }).getByRole("listitem")).toHaveCount(3);
  expect((await request.get("/r/logo-cloud-beam-hub.json")).ok()).toBeTruthy();
});

test("pause button toggles", async ({ page }) => {
  await page.goto(url);
  const btn = page.getByRole("button", { name: /Pause animation/ }).first();
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion: no movement and no pause button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const item = page.getByRole("list", { name: "Where data comes from" }).getByRole("listitem").first();
  await expect(item).toBeVisible();
  await page.waitForTimeout(400);
  const a = await item.boundingBox();
  await page.waitForTimeout(300);
  expect(await item.boundingBox()).toEqual(a);
  await expect(page.getByRole("button", { name: /Pause animation/ })).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
