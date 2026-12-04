import { expect, test } from "@playwright/test";

const url = "/docs/components/timeline";

test("renders as an ordered list and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("list").first().getByRole("listitem").first()).toBeVisible();
  expect((await request.get("/r/timeline.json")).ok()).toBeTruthy();
});

test("reduced motion: progress line is fully drawn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.locator("ol").first().locator("xpath=preceding-sibling::div[1]/div");
  await expect(fill).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 0\)|none/);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
