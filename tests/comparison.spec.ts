import { expect, test } from "@playwright/test";

const url = "/docs/components/comparison";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const table = page.getByRole("table", { name: "Feature comparison" });
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader", { name: /Acme/ })).toBeVisible();
  await expect(table.getByRole("rowheader", { name: /Offline mode/ })).toBeVisible();
  expect((await request.get("/r/comparison.json")).ok()).toBeTruthy();
});

test("reduced motion: rows show without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const row = page.getByRole("table", { name: "Feature comparison" }).getByRole("row").nth(1);
  await row.scrollIntoViewIfNeeded();
  await expect(row).toHaveCSS("opacity", "1");
  expect(await row.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: page does not scroll sideways", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
