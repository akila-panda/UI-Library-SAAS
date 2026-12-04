import { expect, test } from "@playwright/test";

const url = "/docs/components/features";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Everything you need to ship" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ship pages in minutes" }).first()).toBeVisible();
  expect((await request.get("/r/features.json")).ok()).toBeTruthy();
});

test("reduced motion: card does not move on hover", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const card = page.getByRole("link", { name: "Ship pages in minutes" }).first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const before = await card.boundingBox();
  await card.hover();
  await page.waitForTimeout(600);
  expect(await card.boundingBox()).toEqual(before);
});

test("keyboard: link card is focusable", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari");
  await page.goto(url);
  const card = page.getByRole("link", { name: "Ship pages in minutes" }).first();
  await card.focus();
  await expect(card).toBeFocused();
});

test("mobile: no horizontal page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
