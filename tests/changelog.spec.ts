import { expect, test } from "@playwright/test";

const url = "/docs/components/changelog";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("link", { name: "v2.4.0" }).first()).toBeVisible();
  expect((await request.get("/r/changelog.json")).ok()).toBeTruthy();
});

test("filter narrows the list", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Breaking" }).first().click();
  await expect(page.getByRole("link", { name: "v2.3.0" }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "v2.4.0" })).toHaveCount(0);
});

test("reduced motion: entries do not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const y = await page.locator("li[id^='v-']").first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
  expect(y).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
