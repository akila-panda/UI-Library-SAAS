import { expect, test } from "@playwright/test";

const url = "/docs/components/pagination";

test("renders, navigates and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Pagination" }).first();
  await expect(nav.getByRole("button", { name: "Page 6" })).toHaveAttribute("aria-current", "page");
  await nav.getByRole("button", { name: "Next page" }).click();
  await expect(nav.getByRole("button", { name: "Page 7" })).toHaveAttribute("aria-current", "page");
  expect((await request.get("/r/pagination.json")).ok()).toBeTruthy();
});

test("keyboard: Enter on a page button selects it", async ({ page }) => {
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Pagination" }).first();
  await nav.getByRole("button", { name: "Page 20" }).focus();
  await page.keyboard.press("Enter");
  await expect(nav.getByRole("button", { name: "Page 20" })).toHaveAttribute("aria-current", "page");
});

test("reduced motion: indicator does not slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Pagination" }).first();
  await nav.getByRole("button", { name: "Next page" }).click();
  const bg = nav.getByRole("button", { name: "Page 7" }).locator("span[aria-hidden='true']");
  const a = await bg.boundingBox();
  await page.waitForTimeout(50);
  expect(await bg.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
