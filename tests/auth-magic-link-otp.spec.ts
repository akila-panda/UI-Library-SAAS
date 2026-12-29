import { expect, test } from "@playwright/test";

const url = "/docs/components/auth-magic-link-otp";
const root = "[data-slot=magic-link-otp]";

test("email step validates, then the code step opens with the input focused; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const otp = page.locator(root).first();
  await otp.getByRole("button", { name: "Email me a code" }).click();
  await expect(otp.getByRole("alert")).toHaveText("Enter your email.");
  await otp.getByLabel("Email").fill("me@company.io");
  await otp.getByRole("button", { name: "Email me a code" }).click();
  const code = otp.getByLabel("6-digit code");
  await expect(code).toBeFocused();
  expect((await request.get("/r/auth-magic-link-otp.json")).ok()).toBeTruthy();
});

test("typing only keeps digits and a wrong code shows an error and clears", async ({ page }) => {
  await page.goto(url);
  const otp = page.locator(root).first();
  await otp.getByLabel("Email").fill("me@company.io");
  await otp.getByRole("button", { name: "Email me a code" }).click();
  const code = otp.getByLabel("6-digit code");
  await page.keyboard.type("12ab34");
  await expect(code).toHaveValue("1234");
  await page.keyboard.type("00");
  await expect(otp.getByRole("alert")).toContainText("isn't right");
  await expect(code).toHaveValue("");
});

test("the right code signs in; paste works", async ({ page }) => {
  await page.goto(url);
  const otp = page.locator(root).first();
  await otp.getByLabel("Email").fill("me@company.io");
  await otp.getByRole("button", { name: "Email me a code" }).click();
  await otp.getByLabel("6-digit code").fill("123 456");
  await expect(otp.locator("[data-slot=magic-done]")).toBeVisible();
});

test("resend starts disabled with a countdown; change email goes back", async ({ page }) => {
  await page.goto(url);
  const otp = page.locator(root).first();
  await otp.getByLabel("Email").fill("me@company.io");
  await otp.getByRole("button", { name: "Email me a code" }).click();
  await expect(otp.locator("[data-slot=magic-resend]")).toBeDisabled();
  await expect(otp.locator("[data-slot=magic-resend]")).toContainText("Resend in");
  await otp.getByRole("button", { name: "Use a different email" }).click();
  await expect(otp.getByLabel("Email")).toBeVisible();
});

test("link mode asks the person to check their email", async ({ page }) => {
  await page.goto(url);
  const link = page.locator(root).nth(1);
  await link.getByLabel("Email").fill("me@company.io");
  await link.getByRole("button", { name: "Email me a link" }).click();
  await expect(link.getByRole("heading", { name: "Check your email" })).toBeFocused();
});

test("reduced motion: steps only fade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const otp = page.locator(root).first();
  await otp.getByLabel("Email").fill("me@company.io");
  await otp.getByRole("button", { name: "Email me a code" }).click();
  const step = otp.locator("[data-step=code]");
  await expect(step).toBeVisible();
  const t = await step.evaluate((el) => getComputedStyle(el).transform);
  expect(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
