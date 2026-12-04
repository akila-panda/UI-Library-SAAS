import { expect, test } from "@playwright/test";

const url = "/docs/components/bento-grid";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("link", { name: /Faster builds/ })).toBeVisible();
  expect((await request.get("/r/bento-grid.json")).ok()).toBeTruthy();
});

test("reduced motion: cards do not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.waitForTimeout(600);
  const t = await page.locator("[data-bento-card]").first().evaluate((el) => getComputedStyle(el).transform);
  expect(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)").toBeTruthy();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
