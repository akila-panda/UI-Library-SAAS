import { expect, test } from "@playwright/test";

const url = "/docs/components/invoice-page";
const root = "[data-slot=invoice-page]";

test("renders parties, items and totals; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const inv = page.locator(root).first();
  await expect(inv.locator("[data-slot=invoice-row]")).toHaveCount(3);
  await expect(inv.locator("h1")).toContainText("INV-0042");
  expect((await request.get("/r/invoice-page.json")).ok()).toBeTruthy();
});

test("totals add up exactly", async ({ page }) => {
  await page.goto(url);
  const inv = page.locator(root).first();
  await expect(inv.locator("[data-slot=invoice-totals]")).toContainText("$5,786.50");
  await expect(inv.locator("[data-slot=invoice-totals]")).toContainText("$548.75");
  await expect(inv.locator("[data-slot=invoice-total]")).toHaveText("$6,185.25");
});

test("status is text, and a paid invoice shows no Pay button", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-slot=invoice-status]").first()).toContainText("Open");
  const paid = page.locator(root).nth(1);
  await expect(paid.locator("[data-slot=invoice-status]")).toContainText("Paid");
  await expect(paid.locator("[data-slot=invoice-pay]")).toHaveCount(0);
});

test("Pay shows a busy state, then marks the invoice paid and announces it", async ({ page }) => {
  await page.goto(url);
  const inv = page.locator(root).first();
  await inv.locator("[data-slot=invoice-pay]").click();
  await expect(inv.locator("[data-slot=invoice-pay]")).toHaveText("Processing…");
  await expect(inv.locator("[data-slot=invoice-status]")).toContainText("Paid");
  await expect(inv.getByRole("status")).toHaveText("Payment received. Thank you.");
});

test("the table is a labelled, keyboard-focusable scroll region with column headers", async ({ page }) => {
  await page.goto(url);
  const region = page.locator(`${root} [role=region]`).first();
  await region.focus();
  await expect(region).toBeFocused();
  await expect(page.locator(`${root} thead th`)).toHaveCount(10);
});

test("print hides the actions", async ({ page }) => {
  await page.goto(url);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("[data-slot=invoice-actions]").first()).toBeHidden();
});

test("reduced motion: the paper does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const t = await page.locator(`${root} article`).first().evaluate((el) => getComputedStyle(el).translate);
  expect(t === "none" || t.startsWith("0px")).toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
