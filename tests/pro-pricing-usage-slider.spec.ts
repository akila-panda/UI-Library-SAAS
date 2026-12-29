import { expect, test } from "@playwright/test";

const url = "/docs/pro/pricing-usage-slider";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Pay for what you use/ })).toBeVisible();
  expect((await request.get("/r/pricing-usage-slider.json")).ok()).toBeTruthy();
});

test("slider changes the price", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const slider = page.getByRole("slider", { name: "Monthly usage" }).first();
  await slider.focus();
  await page.keyboard.press("Home");
  await expect(slider).toHaveAttribute("aria-valuetext", /\$0/);
  await page.keyboard.press("End");
  await expect(slider).toHaveAttribute("aria-valuetext", /Custom/);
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
