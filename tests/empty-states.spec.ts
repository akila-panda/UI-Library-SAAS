import { test, expect } from "@playwright/test";

const url = "/preview/empty-states";

test.describe("empty-states", () => {
  test("shows all seven variants with headings and actions", async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole("heading", { level: 3 })).toHaveCount(7);
    await expect(page.getByRole("heading", { name: "No results found" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  });

  test("illustrations are hidden from assistive tech", async ({ page }) => {
    await page.goto(url);
    expect(await page.locator("section [aria-hidden=true] svg").count()).toBe(7);
  });

  test("actions are reachable by keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "no keyboard on touch");
    await page.goto(url);
    const b = page.getByRole("button", { name: "Add an item" });
    await b.focus();
    await expect(b).toBeFocused();
  });

  test("reduced motion: no floating drawing", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.waitForTimeout(500);
    const t = await page.locator("section [aria-hidden=true] > div").first().evaluate((e) => getComputedStyle(e).transform);
    expect(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
    await expect(page.getByRole("heading", { name: "Nothing here yet" })).toBeVisible();
  });

  test("RTL renders", async ({ page }) => {
    await page.goto(url);
    await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
    await expect(page.getByRole("heading", { name: "You're offline" })).toBeVisible();
  });
});
