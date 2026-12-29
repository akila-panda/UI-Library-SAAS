import { expect, test } from "@playwright/test";

const url = "/docs/components/dashboard-crm";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Sales pipeline", level: 1 }).first()).toBeVisible();
  await expect(page.getByRole("list", { name: "Lead deals" }).first()).toBeVisible();
  expect((await request.get("/r/dashboard-crm.json")).ok()).toBeTruthy();
});

test("keyboard: move a deal with the select and hear it announced", async ({ page }) => {
  await page.goto(url);
  const select = page.getByLabel("Move Pilot program to stage").first();
  await select.selectOption("qualified");
  await expect(page.getByRole("list", { name: "Qualified deals" }).getByText("Pilot program")).toBeVisible();
  await expect(page.locator("[aria-live=polite]").filter({ hasText: "Moved Pilot program to Qualified" }).first()).toBeAttached();
});

test("list view: search filters rows", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "list" }).first().click();
  await page.getByLabel("Search deals").fill("globex");
  await expect(page.getByRole("row")).toHaveCount(2);
});

test("reduced motion: KPI shows the final value", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByText("$166K").first()).toBeVisible();
});

test("mobile viewport: only the board scrolls horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
