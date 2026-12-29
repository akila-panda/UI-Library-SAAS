import { expect, test } from "@playwright/test";

const url = "/docs/components/stats";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Numbers that hold up" })).toBeVisible();
  await expect(page.getByText("Teams shipping with us").first()).toBeVisible();
  expect((await request.get("/r/stats.json")).ok()).toBeTruthy();
});

test("reduced motion: final values, no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const value = page.locator("dd [aria-hidden='true']").first();
  await value.scrollIntoViewIfNeeded();
  await expect(value).toHaveText("12,400+");
  const cell = page.locator("dl").first().locator("xpath=..");
  expect(await cell.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
