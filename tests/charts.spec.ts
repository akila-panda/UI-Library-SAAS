import { expect, test } from "@playwright/test";

const url = "/docs/components/charts";

test("renders plots and hidden data tables, registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("group", { name: "Revenue and expenses" })).toBeVisible();
  await page.getByRole("group", { name: "Revenue and expenses" }).scrollIntoViewIfNeeded();
  await expect(page.locator("svg.recharts-surface").first()).toBeVisible();
  await expect(page.getByRole("table", { name: "Revenue and expenses" })).toHaveCount(1);
  expect((await request.get("/r/charts.json")).ok()).toBeTruthy();
});

test("tooltip shows formatted values on hover", async ({ page }) => {
  await page.goto(url);
  const plot = page.locator(".recharts-wrapper").first();
  await plot.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  const box = (await plot.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator(".recharts-tooltip-wrapper").first()).toContainText("$");
});

test("reduced motion: renders final state immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("group", { name: "Revenue and expenses" }).scrollIntoViewIfNeeded();
  await expect(page.locator(".recharts-area-curve").first()).toBeVisible({ timeout: 500 });
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
