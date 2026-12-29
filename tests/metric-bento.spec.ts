import { expect, test } from "@playwright/test";

const url = "/docs/components/metric-bento";

test("renders tiles and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Numbers that scale with you" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Uptime" })).toHaveCount(1);
  expect((await request.get("/r/metric-bento.json")).ok()).toBeTruthy();
});

test("screen readers get final values and change text", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByText("99.99%", { exact: true }).last()).toBeAttached();
  await expect(page.getByText("Up 18.4% vs last year")).toBeAttached();
  await expect(page.getByText("Down 22% faster")).toBeAttached();
});

test("number counts up to its final value", async ({ page }) => {
  await page.goto(url);
  const tile = page.getByRole("listitem").filter({ hasText: "Uptime" });
  await tile.scrollIntoViewIfNeeded();
  await expect(tile.locator("p.font-semibold > span[aria-hidden='true']")).toHaveText("99.99%", { timeout: 3000 });
});

test("reduced motion: final value at once, no rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const tile = page.getByRole("listitem").filter({ hasText: "Active teams" });
  await expect(tile).toHaveCSS("transform", "none");
  await tile.scrollIntoViewIfNeeded();
  await expect(tile.locator("p.font-semibold > span[aria-hidden='true']")).toHaveText("12,400");
});

test("mobile viewport: single column, no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  const a = (await page.getByRole("listitem").nth(0).boundingBox())!;
  const b = (await page.getByRole("listitem").nth(1).boundingBox())!;
  expect(Math.abs(a.x - b.x)).toBeLessThan(2);
});
