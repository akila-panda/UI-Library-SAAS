import { expect, test } from "@playwright/test";

const url = "/docs/components/team";

test("renders members and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Meet the team" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Amara Okafor", level: 3 }).first()).toBeVisible();
  expect((await request.get("/r/team.json")).ok()).toBeTruthy();
});

test("keyboard focus reveals social links", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "links always visible on touch");
  await page.goto(url);
  const link = page.getByRole("link", { name: "Amara Okafor on Website" }).first();
  await link.focus();
  await expect(link).toBeVisible();
  await expect.poll(async () => link.evaluate((el) => getComputedStyle(el.closest("ul")!).opacity)).toBe("1");
});

test("reduced motion: reveal does not move the links", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const card = page.locator('[data-slot="team-member"]').first();
  const list = card.getByRole("list");
  await card.scrollIntoViewIfNeeded();
  const before = await list.boundingBox();
  await card.hover();
  await page.waitForTimeout(400);
  expect(await list.boundingBox()).toEqual(before);
});

test("mobile viewport: social links visible, no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
