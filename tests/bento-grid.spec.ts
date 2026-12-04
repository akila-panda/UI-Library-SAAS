import { expect, test } from "@playwright/test";

const url = "/docs/components/bento-grid";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("link", { name: /Faster builds/ })).toBeVisible();
  expect((await request.get("/r/bento-grid.json")).ok()).toBeTruthy();
});

test("reduced motion: cards do not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.waitForTimeout(600);
  const t = await page.locator("[data-bento-card]").first().evaluate((el) => getComputedStyle(el).transform);
  expect(t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)").toBeTruthy();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

const grid = (page: import("@playwright/test").Page) => page.locator("[data-bento-grid]").first();

test("columns follow the container width", async ({ page }) => {
  await page.goto(url);
  const count = () => grid(page).evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  for (const [width, columns] of [["30rem", 1], ["45rem", 2], ["60rem", 3]] as const) {
    await grid(page).evaluate((el, w) => ((el.parentElement as HTMLElement).style.width = w), width);
    await expect.poll(count).toBe(columns);
  }
});

test("featured card spans 2 × 2 on a wide container", async ({ page }) => {
  await page.goto(url);
  await grid(page).evaluate((el) => ((el.parentElement as HTMLElement).style.width = "60rem"));
  const card = page.locator("[data-bento-card][data-featured]");
  await expect(card).toHaveCSS("grid-column-start", "span 2");
  await expect(card).toHaveCSS("grid-row-start", "span 2");
});

test("keyboard focus shows the CTA and moves the spotlight", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "keyboard test");
  await page.goto(url);
  const link = page.getByRole("link", { name: /Faster builds/ });
  await link.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(link.locator("[data-bento-cta]")).toHaveCSS("opacity", "1");
  await expect(page.locator("[data-bento-light]").first()).toHaveCSS("opacity", "1");
});

test("backgrounds are live only while on screen", async ({ page }) => {
  await page.goto(url);
  const card = page.locator("[data-bento-card]").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("data-live", "true");
  await page.setViewportSize({ width: 1000, height: 300 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(card).toHaveAttribute("data-live", "false");
});

test("reduced motion: no spotlight and no live background", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const card = page.locator("[data-bento-card]").first();
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveAttribute("data-live", "false");
  await expect(page.locator("[data-bento-light]")).toHaveCount(0);
});

test("cards below the fold reveal when scrolled to", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 300 });
  await page.goto(url);
  const card = page.locator("[data-bento-card]").last();
  await expect(card).toHaveCSS("opacity", "0");
  await card.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await expect(card).toHaveCSS("opacity", "1");
});
