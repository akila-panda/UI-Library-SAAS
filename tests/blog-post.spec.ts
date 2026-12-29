import { test, expect } from "@playwright/test";

const url = "/preview/blog-post";

test.describe("blog-post", () => {
  test("builds a table of contents and marks the active section", async ({ page, isMobile }) => {
    test.skip(isMobile, "side table of contents is desktop only");
    await page.goto(url);
    const nav = page.getByRole("navigation", { name: "On this page" }).last();
    await expect(nav.getByRole("link")).toHaveCount(5);
    await page.getByRole("heading", { name: "Always offer the quiet path" }).scrollIntoViewIfNeeded();
    await expect(nav.locator('[aria-current="location"]')).toHaveText("Always offer the quiet path");
  });

  test("copy link announces the result", async ({ page, context, browserName }) => {
    test.skip(browserName !== "chromium", "clipboard permission");
    await context.grantPermissions(["clipboard-write"]);
    await page.goto(url);
    await page.getByRole("button", { name: "Copy link" }).click();
    await expect(page.getByRole("status")).toHaveText("Link copied");
  });

  test("related cards are links reachable by keyboard", async ({ page }) => {
    await page.goto(url);
    const link = page.getByRole("link", { name: "A token system for motion" });
    await link.focus();
    await expect(link).toBeFocused();
  });

  test("reading time is shown", async ({ page }) => {
    await page.goto(url);
    await expect(page.getByText(/\d+ min read/)).toBeVisible();
  });

  test("reduced motion renders no progress bar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await expect(page.locator("div.fixed.top-0[aria-hidden=true]")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("mobile uses a disclosure for the contents", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto(url);
    await expect(page.getByText("On this page").first()).toBeVisible();
  });
});
