import { expect, test } from "@playwright/test";

const url = "/docs/components/data-table";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("grid").first()).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "Customer" }).first()).toBeVisible();
  expect((await request.get("/r/data-table.json")).ok()).toBeTruthy();
});

test("sorting sets aria-sort and keyboard moves between rows", async ({ page }) => {
  await page.goto(url);
  const header = page.getByRole("columnheader", { name: "Amount" }).first();
  await header.getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  const first = page.getByRole("row").nth(1);
  await first.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("row").nth(2)).toBeFocused();
});

test("reduced motion: rows do not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const row = page.getByRole("row").nth(1);
  const before = await row.boundingBox();
  await page.getByRole("columnheader", { name: "Customer" }).first().getByRole("button").click();
  await page.waitForTimeout(400);
  expect((await row.boundingBox())!.y).toBeCloseTo(before!.y, 0);
});

test("mobile viewport: table scrolls inside its container", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
