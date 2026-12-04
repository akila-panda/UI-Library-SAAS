import { expect, test } from "@playwright/test";

const url = "/docs/components/stat-card";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const card = page.locator("[data-slot=stat-card]").first();
  await expect(card).toBeVisible();
  await expect(card).toContainText("Revenue");
  await expect(card.locator(".sr-only").first()).toHaveText("Revenue: $48,290");
  expect((await request.get("/r/stat-card.json")).ok()).toBeTruthy();
});

test("reduced motion: final value shown at once, sparkline does not clip-reveal", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const card = page.locator("[data-slot=stat-card]").first();
  await expect(card.locator("[data-slot=stat-value]")).toHaveText("$48,290", { timeout: 500 });
  const clip = await card.locator("[data-slot=stat-sparkline] svg").evaluate((el) => getComputedStyle(el).clipPath);
  expect(clip).toBe("none");
});

test("trend: negative change reads as down and exposes text, not only colour", async ({ page }) => {
  await page.goto(url);
  const change = page.locator("[data-slot=stat-change][data-trend=down]").first();
  await expect(change).toContainText("Down");
  await expect(change).toContainText("3.1%");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator("[data-slot=stat-card]").first()).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
