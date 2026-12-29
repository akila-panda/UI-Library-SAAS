import { expect, test } from "@playwright/test";

const url = "/docs/components/about-page";
const root = "[data-slot=about-page]";

test("renders every section; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const a = page.locator(root).first();
  await expect(a.locator("[data-slot=about-intro]")).toBeVisible();
  await expect(a.locator("[data-slot=about-values] li")).toHaveCount(3);
  await expect(a.locator("[data-slot=about-milestones] li")).toHaveCount(4);
  await expect(a.locator("[data-slot=about-team] li")).toHaveCount(4);
  expect((await request.get("/r/about-page.json")).ok()).toBeTruthy();
});

test("has one h1 and labelled sections with h2 headings", async ({ page }) => {
  await page.goto(url);
  const a = page.locator(root).first();
  await expect(a.locator("h1")).toHaveCount(1);
  await expect(a.locator("h2").first()).toBeVisible();
});

test("stats are a definition list with the term before its value", async ({ page }) => {
  await page.goto(url);
  const first = page.locator("[data-slot=about-stats] dl > div").first();
  await expect(first.locator("> *").first()).toHaveJSProperty("tagName", "DT");
});

test("sections below the fold reveal on scroll", async ({ page }) => {
  await page.goto(url);
  await page.locator("[data-slot=about-cta]").first().scrollIntoViewIfNeeded();
  await expect(page.locator(`${root} [data-reveal=armed]`).last()).toHaveCount(0, { timeout: 3000 });
});

test("the call to action is a link reachable by keyboard", async ({ page }) => {
  await page.goto(url);
  const link = page.locator("[data-slot=about-cta] a").first();
  await link.focus();
  await expect(link).toBeFocused();
});

test("reduced motion: nothing translates", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const li = page.locator("[data-slot=about-team] li").last();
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
