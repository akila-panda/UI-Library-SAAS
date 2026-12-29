import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-settings-billing";

test("renders plan, usage and invoices; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Billing", level: 2 })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Seats" })).toHaveAttribute("aria-valuenow", "4");
  await expect(page.getByRole("progressbar", { name: "Projects" })).toHaveAttribute("aria-valuetext", "12 of 10");
  await expect(page.getByText("Over your limit")).toBeVisible();
  await expect(page.getByRole("row")).toHaveCount(5);
  expect((await request.get("/r/pro-settings-billing.json")).ok()).toBeTruthy();
});

test("cancel flow: dialog opens, Escape keeps plan, confirm cancels", async ({ page }) => {
  await page.goto(url);
  const open = page.getByRole("button", { name: "Cancel plan" });
  await open.click();
  const dialog = page.getByRole("alertdialog", { name: "Cancel your plan?" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await dialog.getByRole("button", { name: "Cancel plan" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Canceled", { exact: true })).toBeVisible();
});

test("reduced motion: meters show their final value immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.getByRole("progressbar", { name: "Seats" }).locator("div");
  expect(await fill.evaluate((el) => getComputedStyle(el).transform)).toMatch(/matrix\(0\.8/);
});

test("mobile viewport: no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
