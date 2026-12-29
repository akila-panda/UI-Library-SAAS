import { expect, test } from "@playwright/test";

const url = "/docs/components/social-post-wall";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Loved by teams who ship" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(6);
  expect((await request.get("/r/social-post-wall.json")).ok()).toBeTruthy();
});

test("filter by source and show more", async ({ page }) => {
  await page.goto(url);
  const filter = page.getByRole("group", { name: "Filter posts by source" });
  await filter.getByRole("button", { name: "Chirp" }).click();
  await expect(filter.getByRole("button", { name: "Chirp" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("article")).toHaveCount(4);
  await filter.getByRole("button", { name: "All" }).click();
  await page.getByRole("button", { name: "Show more posts" }).click();
  await expect(page.getByRole("article")).toHaveCount(12);
  await expect(page.getByRole("button", { name: "Show more posts" })).toHaveCount(0);
});

test("keyboard: show more moves focus to the first new post", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const more = page.getByRole("button", { name: "Show more posts" });
  await more.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("article").nth(6)).toBeFocused();
});

test("counts are readable by assistive tech", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("article").first()).toContainText("1.2K likes");
});

test("reduced motion: cards do not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("article").first().locator("..")).toHaveCSS("transform", "none");
});

test("mobile viewport: single column, no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  const a = (await page.getByRole("article").nth(0).boundingBox())!;
  const b = (await page.getByRole("article").nth(1).boundingBox())!;
  expect(Math.abs(a.x - b.x)).toBeLessThan(2);
});
