import { expect, test } from "@playwright/test";

const url = "/docs/components/security-trust";
const root = "[data-slot=security-trust]";

test("renders badges, practices and facts; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const s = page.locator(root).first();
  await expect(s.locator("[data-slot=security-badges] li")).toHaveCount(4);
  await expect(s.locator("[data-slot=security-practices] li")).toHaveCount(6);
  await expect(s.locator("[data-slot=security-facts] dt")).toHaveCount(4);
  expect((await request.get("/r/security-trust.json")).ok()).toBeTruthy();
});

test("status is written out, not colour only", async ({ page }) => {
  await page.goto(url);
  const status = page.locator("[data-slot=security-status]");
  await expect(status.first()).toContainText("Certified");
  await expect(status.last()).toContainText("In progress");
});

test("badges with an href are links and reachable by keyboard", async ({ page }) => {
  await page.goto(url);
  const link = page.locator("[data-slot=security-badges] a").first();
  await link.focus();
  await expect(link).toBeFocused();
});

test("content below the fold reveals on scroll", async ({ page }) => {
  await page.goto(url);
  await page.locator("[data-slot=security-facts]").first().scrollIntoViewIfNeeded();
  await expect(page.locator(`${root} [data-reveal=armed]`)).toHaveCount(0, { timeout: 3000 });
});

test("reduced motion: nothing translates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const li = page.locator("[data-slot=security-practices] li").last();
  await li.scrollIntoViewIfNeeded();
  const t = await li.evaluate((el) => getComputedStyle(el).translate);
  expect(t === "none" || t.startsWith("0px")).toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
