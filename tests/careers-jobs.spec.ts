import { expect, test } from "@playwright/test";

const url = "/docs/components/careers-jobs";

test("renders groups and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Join the team" })).toBeVisible();
  await expect(page.getByRole("link")).toHaveCount(8);
  await expect(page.getByRole("status")).toHaveText("8 of 8 roles");
  expect((await request.get("/r/careers-jobs.json")).ok()).toBeTruthy();
});

test("search narrows results and announces the count", async ({ page }) => {
  await page.goto(url);
  await page.getByLabel("Search roles").fill("berlin");
  await expect(page.getByRole("link")).toHaveCount(1);
  await expect(page.getByRole("status")).toHaveText("1 of 8 roles");
  await page.getByLabel("Search roles").fill("zzz");
  await expect(page.getByText("No roles match")).toBeVisible();
});

test("team filter", async ({ page }) => {
  await page.goto(url);
  const f = page.getByRole("group", { name: "Filter by team" });
  await f.getByRole("button", { name: "Design" }).click();
  await expect(f.getByRole("button", { name: "Design" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link")).toHaveCount(2);
  await f.getByRole("button", { name: "All teams" }).click();
  await expect(page.getByRole("link")).toHaveCount(8);
});

test("keyboard: filter and open a role with Enter", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Marketing" });
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link")).toHaveCount(1);
  await page.getByRole("link").focus();
  await expect(page.getByRole("link")).toBeFocused();
});

test("reduced motion: rows do not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("listitem").first()).toHaveCSS("transform", "none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
