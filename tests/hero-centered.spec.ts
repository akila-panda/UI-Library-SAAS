import { expect, test } from "@playwright/test";

const url = "/docs/components/hero-centered";

test("renders heading, actions and registry item", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1, name: /Build interfaces that feel/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get started" })).toBeVisible();
  expect((await request.get("/r/hero-centered.json")).ok()).toBeTruthy();
});

test("reduced motion: content does not travel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h1 = page.getByRole("heading", { level: 1, name: /Build interfaces that feel/ });
  const a = await h1.boundingBox();
  await page.waitForTimeout(600);
  expect(await h1.boundingBox()).toEqual(a);
});

test("keyboard: actions are reachable in order", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "WebKit on iOS does not Tab to links");
  await page.goto(url);
  await page.getByRole("link", { name: "Get started" }).focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Browse components" })).toBeFocused();
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
