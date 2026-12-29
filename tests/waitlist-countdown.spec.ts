import { expect, test } from "@playwright/test";

const url = "/docs/components/waitlist-countdown";
const root = "[data-slot=waitlist-countdown]";

test("renders the countdown with four units; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const first = page.locator(root).first();
  await expect(first.locator("[data-slot=countdown-unit]")).toHaveCount(4);
  await expect(first.locator("[role=timer] .sr-only")).toContainText("days");
  expect((await request.get("/r/waitlist-countdown.json")).ok()).toBeTruthy();
});

test("the seconds digit changes while on screen", async ({ page }) => {
  await page.goto(url);
  const seconds = page.locator(root).first().locator("[data-slot=countdown-unit]").nth(3);
  const before = await seconds.innerText();
  await expect.poll(async () => seconds.innerText(), { timeout: 4000 }).not.toBe(before);
});

test("validates the email, then shows the success message", async ({ page }) => {
  await page.goto(url);
  const first = page.locator(root).first();
  await first.getByRole("button", { name: "Notify me" }).click();
  await expect(first.getByRole("alert")).toHaveText("Enter your email.");
  await first.getByLabel("Email address").fill("me@company.io");
  await first.getByRole("button", { name: "Notify me" }).click();
  await expect(first.locator("[data-slot=waitlist-success]")).toBeVisible();
});

test("switches to the live state when the countdown ends", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-slot=waitlist-launched]").first()).toBeVisible({ timeout: 15000 });
});

test("reduced motion: digits swap without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const digit = page.locator(root).first().locator("[data-slot=countdown-unit] [aria-hidden=true] span span").first();
  const translate = await digit.evaluate((el) => getComputedStyle(el).transform);
  expect(translate === "none" || translate === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
