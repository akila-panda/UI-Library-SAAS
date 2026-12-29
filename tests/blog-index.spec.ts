import { expect, test } from "@playwright/test";

const url = "/docs/components/blog-index";
const root = "[data-slot=blog-index]";

test("shows a featured post and the first page of posts; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const b = page.locator(root).first();
  await expect(b.locator("[data-featured]")).toHaveCount(1);
  await expect(b.locator("[data-slot=blog-post]")).toHaveCount(5);
  expect((await request.get("/r/blog-index.json")).ok()).toBeTruthy();
});

test("each post has exactly one link, on its title", async ({ page }) => {
  await page.goto(url);
  const posts = page.locator(`${root} article`);
  for (let i = 0; i < (await posts.count()); i++) {
    await expect(posts.nth(i).locator("a")).toHaveCount(1);
  }
});

test("category filter narrows the list and announces the count", async ({ page }) => {
  await page.goto(url);
  const b = page.locator(root).first();
  await b.getByRole("button", { name: "Guides" }).click();
  await expect(b.getByRole("button", { name: "Guides" })).toHaveAttribute("aria-pressed", "true");
  await expect(b.locator("[data-slot=blog-post]")).toHaveCount(2);
  await expect(b.getByRole("status")).toHaveText("Showing 2 of 2 posts");
});

test("Load more adds posts and moves focus to the first new one", async ({ page }) => {
  await page.goto(url);
  const b = page.locator(root).first();
  await b.locator("[data-slot=blog-more]").click();
  await expect(b.locator("[data-slot=blog-post]")).toHaveCount(8);
  await expect(b.locator("[data-slot=blog-more]")).toHaveCount(0);
  await expect(page.locator(":focus")).toHaveText("A practical guide to onboarding your team");
});

test("keyboard: filter buttons toggle with Enter", async ({ page }) => {
  await page.goto(url);
  const btn = page.locator(root).first().getByRole("button", { name: "Company" });
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(btn).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion: posts do not animate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const name = await page.locator(`${root} [data-slot=blog-post]`).first().evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.locator(root).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
