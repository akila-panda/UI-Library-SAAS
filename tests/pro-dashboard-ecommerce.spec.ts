import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-dashboard-ecommerce";

test("renders KPIs, chart, orders and registry item", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Store overview", level: 2 })).toBeVisible();
  await expect(page.getByText("$48,250", { exact: true })).toBeAttached();
  await expect(page.getByRole("radio", { name: "7 days" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("row")).toHaveCount(8 + 7); // orders + hidden chart data table
  expect((await request.get("/r/pro-dashboard-ecommerce.json")).ok()).toBeTruthy();
});

test("range switch is keyboard operable and updates the summary", async ({ page }) => {
  await page.goto(url);
  const r7 = page.getByRole("radio", { name: "7 days" });
  await r7.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "30 days" })).toBeFocused();
  await expect(page.getByRole("radio", { name: "30 days" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("group", { name: /Revenue, 30 days/ })).toBeVisible();
});

test("chart: arrow keys move the active point and announce it", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("group", { name: /Revenue, 7 days/ }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("status").filter({ hasText: "Mon:" })).toBeVisible();
  await page.keyboard.press("End");
  await expect(page.getByRole("status").filter({ hasText: "Sun:" })).toBeVisible();
});

test("orders filter by status and restock removes an alert", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Shipped", exact: true }).click();
  await expect(page.getByRole("button", { name: /Open order/ })).toHaveCount(2);
  await page.getByRole("button", { name: "Restock Canvas tote (natural)" }).click();
  await expect(page.getByRole("button", { name: "Restock Canvas tote (natural)" })).toHaveCount(0);
});

test("reduced motion: KPI shows final value; mobile has no horizontal overflow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByText("$48,250").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
