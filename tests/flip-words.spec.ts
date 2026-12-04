import { expect, test } from "@playwright/test";

const url = "/docs/components/flip-words";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator("[data-flip-word]").first()).toBeVisible();
  expect((await request.get("/r/flip-words.json")).ok()).toBeTruthy();
});

test("reduced motion: word does not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const word = page.locator("[data-flip-word]").first();
  const first = await word.boundingBox();
  await page.waitForTimeout(3000);
  expect((await word.boundingBox())!.y).toBe(first!.y);
  expect(await word.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
