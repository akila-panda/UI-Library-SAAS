import { expect, test } from "@playwright/test";

const url = "/docs/components/sparkles";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Quietly alive" })).toBeVisible();
  await expect(page.locator("canvas[aria-hidden='true']").first()).toBeAttached();
  expect((await request.get("/r/sparkles.json")).ok()).toBeTruthy();
});

test("reduced motion: canvas stays static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const canvas = page.locator("canvas").first();
  const frame = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const a = await frame();
  await page.waitForTimeout(600);
  expect(await frame()).toBe(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
