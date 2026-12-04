import { expect, test } from "@playwright/test";

const url = "/docs/components/aurora-background";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Light that moves quietly" })).toBeVisible();
  expect((await request.get("/r/aurora-background.json")).ok()).toBeTruthy();
});

test("reduced motion: layers are static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const name = await page.locator("[data-aurora-layer]").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
