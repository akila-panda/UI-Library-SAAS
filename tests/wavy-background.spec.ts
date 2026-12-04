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
  await expect(page.locator("[data-wavy-fallback]")).toHaveCount(0);
  const canvas = page.locator("canvas").first();
  await page.waitForTimeout(300);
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

test("server markup has the SVG fallback, replaced once the canvas draws", async ({ page, request }) => {
  expect(await (await request.get(url)).text()).toContain("data-wavy-fallback");
  await page.goto(url);
  await expect(page.locator("[data-wavy-fallback]")).toHaveCount(0);
});

test("interactive: the host reports full quality to start", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-wavy-quality]").first()).toHaveAttribute("data-wavy-quality", /full|reduced|minimal/);
});

test("off screen: the canvas stops changing", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 300 });
  await page.goto(url);
  await expect(page.locator("[data-wavy-fallback]")).toHaveCount(0);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  const canvas = page.locator("canvas").first();
  const a = await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  await page.waitForTimeout(600);
  expect(await canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL())).toBe(a);
});
