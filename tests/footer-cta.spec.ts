import { expect, test } from "@playwright/test";

const url = "/docs/components/footer-cta";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("contentinfo").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Ship your next release with confidence" }).first()).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Footer" }).first()).toBeVisible();
  expect((await request.get("/r/footer-cta.json")).ok()).toBeTruthy();
});

test("email form validates, then confirms", async ({ page }) => {
  await page.goto(url);
  test.skip((await page.getByLabel("Email address").count()) === 0, "newsletter example not on this page");
  const form = page.locator("form").filter({ has: page.getByLabel("Email address") }).first();
  await form.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter your email." })).toBeVisible();
  await expect(page.getByLabel("Email address").first()).toBeFocused();
  await page.getByLabel("Email address").first().fill("ada@company.com");
  await form.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Thanks! Check your inbox to confirm.")).toBeVisible();
});

test("keyboard: footer links are reachable and Back to top works", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const link = page.getByRole("link", { name: "Pricing" }).first();
  await link.focus();
  await expect(link).toBeFocused();
  await page.getByRole("button", { name: "Back to top" }).first().click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(50);
});

test("reduced motion: CTA panel does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const y = await page.getByRole("heading", { name: "Ship your next release with confidence" }).first().evaluate((el) => new DOMMatrix(getComputedStyle(el.parentElement!).transform).m42);
  expect(y).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
