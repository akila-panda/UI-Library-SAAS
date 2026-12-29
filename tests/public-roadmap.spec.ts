import { expect, test } from "@playwright/test";

const url = "/docs/components/public-roadmap";

test("renders columns and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "What we are building" })).toBeVisible();
  for (const name of ["Planned", "In progress", "Shipped"]) await expect(page.getByRole("heading", { name })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(8);
  expect((await request.get("/r/public-roadmap.json")).ok()).toBeTruthy();
});

test("vote toggles, updates the count and announces", async ({ page }) => {
  await page.goto(url);
  const btn = page.getByRole("button", { name: /votes for Scheduled exports/ });
  await expect(btn).toHaveAttribute("aria-pressed", "false");
  await expect(btn).toContainText("214 votes");
  await btn.click();
  await expect(btn).toHaveAttribute("aria-pressed", "true");
  await expect(btn).toContainText("215 votes");
  await expect(page.getByRole("status")).toHaveText("Voted for Scheduled exports");
  await btn.click();
  await expect(btn).toContainText("214 votes");
});

test("shipped items show votes without a button", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: /Single sign-on/ })).toHaveCount(0);
  await expect(page.getByRole("article").filter({ hasText: "Single sign-on" })).toContainText("301 votes");
});

test("tag filter narrows every column", async ({ page }) => {
  await page.goto(url);
  const f = page.getByRole("group", { name: "Filter by topic" });
  await f.getByRole("button", { name: "Security" }).click();
  await expect(f.getByRole("button", { name: "Security" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("article")).toHaveCount(2);
  await f.getByRole("button", { name: "All" }).click();
  await expect(page.getByRole("article")).toHaveCount(8);
});

test("keyboard: Space votes", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const btn = page.getByRole("button", { name: /votes for Dark mode/ });
  await btn.focus();
  await page.keyboard.press("Space");
  await expect(btn).toHaveAttribute("aria-pressed", "true");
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
  const b = (await page.getByRole("article").nth(3).boundingBox())!;
  expect(Math.abs(a.x - b.x)).toBeLessThan(2);
});
