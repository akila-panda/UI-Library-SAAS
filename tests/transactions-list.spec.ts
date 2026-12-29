import { expect, test } from "@playwright/test";

const url = "/docs/components/transactions-list";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Transactions", level: 2 }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Stripe payout/ }).first()).toBeVisible();
  expect((await request.get("/r/transactions-list.json")).ok()).toBeTruthy();
});

test("filter and search narrow the list", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Pending", exact: true }).click();
  await expect(page.getByRole("button", { name: /AWS/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Stripe payout/ })).toHaveCount(0);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByLabel("Search transactions").fill("figma");
  await expect(page.getByRole("button", { name: /Figma/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Notion/ })).toHaveCount(0);
});

test("keyboard: Enter expands a row and exposes details", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const row = page.getByRole("button", { name: /Stripe payout/ }).first();
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText("PO-84721")).toBeVisible();
});

test("load more reveals the remaining rows", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: /Gym membership/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Load more" }).click();
  await expect(page.getByRole("button", { name: /Freelance design/ })).toBeVisible();
});

test("reduced motion: totals show final value immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByText("$8,099.50").first()).toBeVisible();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
