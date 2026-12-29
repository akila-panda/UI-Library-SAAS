import { expect, test } from "@playwright/test";

const url = "/docs/components/cart-drawer";
const open = async (page: import("@playwright/test").Page) => {
  await page.goto(url);
  await page.getByRole("button", { name: /^Cart/ }).click();
  return page.getByRole("dialog");
};

test("opens as a dialog and registry item is served", async ({ page, request }) => {
  const dlg = await open(page);
  await expect(dlg.getByRole("heading", { name: "Your cart (4)" })).toBeVisible();
  await expect(dlg.getByRole("listitem")).toHaveCount(3);
  expect((await request.get("/r/cart-drawer.json")).ok()).toBeTruthy();
});

test("quantity, remove and undo", async ({ page }) => {
  const dlg = await open(page);
  await dlg.getByRole("button", { name: "Increase quantity of Linen overshirt" }).click();
  await expect(dlg.getByRole("status")).toHaveText("Linen overshirt: quantity 2");
  await dlg.getByRole("button", { name: "Remove Canvas tote" }).click();
  await expect(dlg.getByRole("listitem")).toHaveCount(2);
  await dlg.getByRole("button", { name: "Undo" }).click();
  await expect(dlg.getByRole("listitem")).toHaveCount(3);
});

test("promo code: invalid, then valid", async ({ page }) => {
  const dlg = await open(page);
  await dlg.getByLabel("Promo code").fill("nope");
  await dlg.getByRole("button", { name: "Apply" }).click();
  await expect(dlg.getByText("That code is not valid.")).toBeVisible();
  await dlg.getByLabel("Promo code").fill("SAVE10");
  await dlg.getByRole("button", { name: "Apply" }).click();
  await expect(dlg.getByText("SAVE10 applied.").first()).toBeVisible();
  await expect(dlg.locator("dt", { hasText: "Discount" })).toBeVisible();
});

test("checkout validates, places the order and confirms", async ({ page }) => {
  const dlg = await open(page);
  await dlg.getByRole("button", { name: "Checkout", exact: true }).click();
  await expect(dlg.getByRole("heading", { name: "Checkout" })).toBeFocused();
  await dlg.getByRole("button", { name: /Place order/ }).click();
  await expect(dlg.locator("[aria-invalid='true']")).toHaveCount(5);
  await expect(dlg.getByLabel("Email")).toBeFocused();
  await dlg.getByLabel("Email").fill("ada@example.com");
  await dlg.getByLabel("Full name").fill("Ada Lovelace");
  await dlg.getByLabel("Address").fill("1 Main St");
  await dlg.getByLabel("City").fill("London");
  await dlg.getByLabel("Postal code").fill("N1 1AA");
  await dlg.getByRole("button", { name: /Place order/ }).click();
  await expect(dlg.getByRole("heading", { name: "Thank you for your order" })).toBeVisible();
  await expect(dlg.getByText("We sent a receipt to ada@example.com.")).toBeVisible();
});

test("keyboard: Esc closes and focus returns to the trigger", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  const dlg = await open(page);
  await expect(dlg).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Cart/ })).toBeFocused();
});

test("reduced motion: opens without sliding", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const dlg = await open(page);
  await expect(dlg).toHaveCSS("transform", "none");
});

test("mobile viewport: drawer is full width, no page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  const dlg = await open(page);
  const w = (await dlg.boundingBox())!.width;
  expect(Math.round(w)).toBe(await page.evaluate(() => window.innerWidth));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
