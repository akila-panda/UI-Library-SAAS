import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-product-detail";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Everyday tote", level: 1 })).toBeVisible();
  await expect(page.getByRole("img", { name: "Rated 4.6 out of 5 from 128 reviews" })).toBeVisible();
  await expect(page.getByText("Only 4 left")).toBeVisible();
  expect((await request.get("/r/pro-product-detail.json")).ok()).toBeTruthy();
});

test("picking a colour jumps the gallery; sold-out values are skipped by the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  const sage = page.getByRole("radio", { name: "Sage" });
  await sage.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Clay" })).toBeFocused();
  await expect(page.getByRole("img", { name: "Clay tote, front view" }).first()).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(sage).toBeFocused(); // "Ink (sold out)" is skipped
  await expect(page.getByRole("radio", { name: "Ink (sold out)" })).toHaveAttribute("aria-disabled", "true");
});

test("quantity is capped by stock and add to cart shows error then success", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  const inc = page.getByRole("button", { name: "Increase quantity" });
  for (let i = 0; i < 6; i++) await inc.click({ force: true });
  await expect(page.locator("output")).toHaveText("4");
  await expect(inc).toBeDisabled();
  await page.getByRole("radio", { name: "S", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("alert")).toHaveText("Only 2 of that size are available right now.");
  await page.getByRole("radio", { name: "M", exact: true }).click();
  await page.getByRole("button", { name: "Add to cart" }).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeVisible();
});

test("gallery buttons and thumbnails change the image", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.getByRole("button", { name: "Next image" }).click({ force: true });
  await expect(page.getByRole("status").filter({ hasText: "Image 2 of 5" })).toBeAttached();
  await page.getByRole("button", { name: /Show image 5/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Image 5 of 5" })).toBeAttached();
});

test("reduced motion: gallery image does not scale on hover", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  const img = page.getByRole("img", { name: "Sage tote, front view" }).first();
  await img.hover();
  await page.waitForTimeout(500);
  expect(await img.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile: sticky buy bar appears after scrolling past the button; no overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.getByRole("button", { name: "Add to cart" }).last()).toBeVisible();
});
