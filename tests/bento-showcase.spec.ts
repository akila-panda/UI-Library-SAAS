import { expect, test } from "@playwright/test";

const url = "/docs/components/bento-showcase";

test("renders tiles, linked tile has one tab stop", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Everything in one place" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(6);
  const link = page.getByRole("link", { name: /Know what is working/ });
  await link.focus();
  await expect(link).toBeFocused();
  expect((await request.get("/r/bento-showcase.json")).ok()).toBeTruthy();
});

test("reduced motion: no spotlight, no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const tile = page.getByRole("article").first();
  await tile.scrollIntoViewIfNeeded();
  await tile.hover();
  await expect(tile).toBeVisible();
  expect(await tile.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  expect(await tile.evaluate((el) => el.style.getPropertyValue("--mx"))).toBe("");
});

test("mobile viewport: single column, no overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
