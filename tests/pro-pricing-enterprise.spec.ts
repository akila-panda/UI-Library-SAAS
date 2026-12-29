import { expect, test } from "@playwright/test";

const url = "/docs/pro/pricing-enterprise";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Built for security reviews/ })).toBeVisible();
  expect((await request.get("/r/pricing-enterprise.json")).ok()).toBeTruthy();
});

test("validates, then shows success", async ({ page }) => {
  await page.goto(url);
  const section = page.locator("section").first();
  await section.getByRole("button", { name: "Contact sales" }).click();
  await expect(section.getByText("This field is required.").first()).toBeVisible();
  await section.getByLabel("Full name").fill("Ada Lovelace");
  await section.getByLabel("Work email").fill("ada@example.com");
  await section.getByLabel("Company").fill("Analytical Engines");
  await section.getByRole("button", { name: "Contact sales" }).click();
  await expect(section.getByRole("status")).toContainText("Thanks");
});

test("reduced motion: heading settles without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h = page.getByRole("heading", { level: 2 }).first();
  await expect(h).toBeVisible();
  await page.waitForTimeout(400);
  const a = await h.boundingBox();
  await page.waitForTimeout(300);
  expect(await h.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
