import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-footer-mega";

test("renders landmarks and registry item is served", async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Product", level: 3 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pricing" })).toBeVisible();
  expect((await request.get("/r/pro-footer-mega.json")).ok()).toBeTruthy();
});

test("newsletter validates, shows error, then success", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  const email = page.getByLabel("Email address");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await email.fill("fail@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByText("We couldn\u2019t subscribe that address.")).toBeVisible();
  await email.fill("mira@example.com");
  await page.getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Thanks!" })).toBeVisible();
});

test("mobile: columns collapse into disclosures", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Resources" });
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("link", { name: "Guides" })).toBeHidden();
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByRole("link", { name: "Guides" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test("reduced motion: disclosure does not clip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await page.getByRole("button", { name: "Company" }).click();
  const list = page.getByRole("link", { name: "About" }).locator("xpath=ancestor::ul/parent::div");
  await expect.poll(async () => list.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
});

test("keyboard: locale select is reachable", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.getByLabel("Language").focus();
  await expect(page.getByLabel("Language")).toBeFocused();
});
