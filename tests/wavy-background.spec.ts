import { expect, test } from "@playwright/test";

const url = "/docs/components/wavy-background";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByText("Ship interfaces that feel alive")).toBeVisible();
  await expect(page.locator("canvas").first()).toBeAttached();
  expect((await request.get("/r/wavy-background.json")).ok()).toBeTruthy();
});

test("reduced motion: canvas is static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const canvas = page.locator("canvas").first();
  const a = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(600);
  const b = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  expect(a).toBe(b);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
