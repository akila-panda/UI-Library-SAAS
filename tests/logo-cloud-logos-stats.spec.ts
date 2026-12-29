import { expect, test } from "@playwright/test";

const url = "/docs/components/logo-cloud-logos-stats";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Teams of every size build with us" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Lumen" }).first()).toBeVisible();
  expect((await request.get("/r/logo-cloud-logos-stats.json")).ok()).toBeTruthy();
});

test("stats count up to the final value", async ({ page }) => {
  await page.goto(url);
  const stat = page.getByText("Teams shipping with us").first();
  await stat.scrollIntoViewIfNeeded();
  await expect(stat.locator("xpath=..").getByText("4,200+", { exact: true }).first()).toBeAttached();
  await expect(page.locator("dd [aria-hidden]").first()).toHaveText("4,200+", { timeout: 4000 });
});

test("reduced motion: final values shown immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("dd [aria-hidden]").first()).toHaveText("4,200+");
});

test("mobile: no horizontal page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
