import { expect, test } from "@playwright/test";

const url = "/docs/components/auth";

test("renders login and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Welcome back" }).first()).toBeVisible();
  expect((await request.get("/r/auth.json")).ok()).toBeTruthy();
});

test("login validation shows errors tied to fields", async ({ page }) => {
  await page.goto(url);
  const form = page.locator("form").first();
  await form.getByRole("button", { name: "Log in" }).click();
  await expect(form.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await expect(form.getByText("Enter a valid email address.")).toBeVisible();
});

test("switching to signup focuses the first field and shows strength", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Create account" }).first().click();
  await expect(page.getByRole("heading", { name: "Create your account" }).first()).toBeVisible();
  await expect(page.getByLabel("Name").first()).toBeFocused();
  await page.getByLabel("Password", { exact: true }).first().fill("Abcd1234!xyz");
  await expect(page.getByRole("meter").first()).toHaveAttribute("aria-valuenow", "4");
  await page.getByRole("button", { name: "Show password" }).first().click();
  await expect(page.getByLabel("Password", { exact: true }).first()).toHaveAttribute("type", "text");
});

test("reduced motion: mode switch does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Create account" }).first().click();
  await page.waitForTimeout(50);
  const x = await page.getByRole("heading", { name: "Create your account" }).first().evaluate((el) => new DOMMatrix(getComputedStyle(el.parentElement!.parentElement!).transform).m41);
  expect(x).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
