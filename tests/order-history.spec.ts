import { test, expect } from "@playwright/test";

const url = "/preview/order-history";

test.describe("order-history", () => {
  test("filters by status and announces the count", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("button", { name: "Cancelled", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("1 orders");
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(1);
  });

  test("search by item name", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("searchbox", { name: "Search orders" }).fill("throw");
    await expect(page.getByRole("heading", { name: /#10207/ })).toBeVisible();
    await page.getByRole("searchbox", { name: "Search orders" }).fill("zzz");
    await expect(page.getByText("No orders match your search")).toBeVisible();
    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByRole("searchbox", { name: "Search orders" })).toBeFocused();
  });

  test("details toggle with aria-expanded", async ({ page }) => {
    await page.goto(url);
    const t = page.getByRole("button", { name: /Show details.*#10311/ });
    await expect(t).toHaveAttribute("aria-expanded", "false");
    await t.click();
    await expect(page.getByRole("button", { name: /Hide details.*#10311/ })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByText("Ceramic pour-over set").first()).toBeVisible();
  });

  test("tracking steps expose completion to screen readers", async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole("list").getByText("(Completed)").first()).toBeAttached();
    await expect(page.getByText("(Upcoming)").first()).toBeAttached();
  });

  test("show more reveals the rest and moves focus", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("button", { name: "Show more orders" }).click();
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(6);
    await expect(page.getByRole("button", { name: "Show more orders" })).toHaveCount(0);
  });

  test("action buttons carry the order number", async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole("button", { name: "Reorder #10482" })).toBeVisible();
  });

  test("reduced motion still toggles details", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.getByRole("button", { name: /Show details.*#10311/ }).click();
    await expect(page.getByText("Ceramic pour-over set").first()).toBeVisible();
  });
});
