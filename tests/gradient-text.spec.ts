import { expect, test } from "@playwright/test";

const url = "/docs/components/gradient-text";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Build faster, ship calmer" })).toBeVisible();
  expect((await request.get("/r/gradient-text.json")).ok()).toBeTruthy();
});

test("reduced motion: gradient is static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const name = await page
    .getByRole("heading", { name: "Build faster, ship calmer" })
    .evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
