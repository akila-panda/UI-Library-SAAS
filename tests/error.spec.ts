import { expect, test } from "@playwright/test";

const url = "/docs/components/error";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Page not found" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to home" }).first()).toBeVisible();
  expect((await request.get("/r/error.json")).ok()).toBeTruthy();
});

test("reduced motion: no translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.mouse.move(200, 200);
  const y = await page.getByRole("heading", { name: "Page not found" }).first().evaluate((el) => new DOMMatrix(getComputedStyle(el.parentElement!).transform).m42);
  expect(y).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
