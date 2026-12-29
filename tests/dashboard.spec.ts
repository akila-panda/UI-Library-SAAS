import { expect, test } from "@playwright/test";

const url = "/docs/components/dashboard";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Overview", level: 1 }).first()).toBeVisible();
  await expect(page.getByRole("table").first()).toBeVisible();
  expect((await request.get("/r/dashboard.json")).ok()).toBeTruthy();
});

test("chart keyboard reads values", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  await page.getByRole("group", { name: /arrow keys/ }).first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[aria-live=polite]").filter({ hasText: "Revenue" }).first()).toBeAttached();
});

test("reduced motion: KPI shows the final value immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByText("$48,210").first()).toBeVisible();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
