import { expect, test } from "@playwright/test";

const url = "/docs/components/progress";

test("renders with progressbar semantics and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const bar = page.getByRole("progressbar", { name: "Uploading assets" });
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("aria-valuemin", "0");
  await expect(bar).toHaveAttribute("aria-valuemax", "100");
  await expect(bar).toHaveAttribute("aria-valuenow", "64");
  expect((await request.get("/r/progress.json")).ok()).toBeTruthy();
});

test("indeterminate has no aria-valuenow", async ({ page }) => {
  await page.goto(url);
  const bar = page.getByRole("progressbar", { name: "Syncing workspace" });
  await expect(bar).not.toHaveAttribute("aria-valuenow", /.*/);
  await expect(bar).toHaveAttribute("aria-busy", "true");
});

test("reduced motion: fill shows final value immediately and loops do not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.getByRole("progressbar", { name: "Uploading assets" }).locator("div > div").last();
  expect(await fill.evaluate((el) => getComputedStyle(el).transform)).toMatch(/matrix\(0\.64/);
  const busy = page.getByRole("progressbar", { name: "Syncing workspace" }).locator("div > div").last();
  const before = await busy.boundingBox();
  await page.waitForTimeout(600);
  expect(await busy.boundingBox()).toEqual(before);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
