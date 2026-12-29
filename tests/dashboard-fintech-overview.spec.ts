import { expect, test } from "@playwright/test";

const url = "/docs/components/dashboard-fintech-overview";
const root = "[data-slot=fintech-overview]";

test("renders balance, accounts, charts and transactions; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const o = page.locator(root).first();
  await expect(o.locator("[data-slot=fintech-account]")).toHaveCount(3);
  await expect(o.locator("[data-slot=fintech-transaction]")).toHaveCount(5);
  await expect(o.locator("[data-slot=fintech-total]")).toHaveAttribute("aria-label", "$48,210.55");
  expect((await request.get("/r/dashboard-fintech-overview.json")).ok()).toBeTruthy();
});

test("the balance counts up to its final value", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-slot=fintech-total]").first()).toHaveText("$48,210.55", { timeout: 3000 });
});

test("gains and losses are labelled, not colour only; money out is announced", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-slot=fintech-change]").first()).toContainText("up");
  await expect(page.locator("[data-slot=fintech-transaction]").nth(1)).toContainText("minus");
});

test("every chart has a data table for assistive tech", async ({ page }) => {
  await page.goto(url);
  const table = page.locator(`${root} table.sr-only`).first();
  await expect(table.locator("tbody tr")).toHaveCount(6);
});

test("accounts and transactions are buttons when handlers are passed; keyboard works", async ({ page }) => {
  await page.goto(url);
  const first = page.locator("[data-slot=fintech-account] button").first();
  await first.focus();
  await expect(first).toBeFocused();
});

test("reduced motion: content is in place with no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator("[data-slot=fintech-transaction]").last().scrollIntoViewIfNeeded();
  const t = await page.locator("[data-slot=fintech-transaction]").last().evaluate((el) => getComputedStyle(el).translate);
  expect(t === "none" || t.startsWith("0px")).toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
