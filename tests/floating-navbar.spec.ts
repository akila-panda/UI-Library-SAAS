import { expect, test } from "@playwright/test";

const url = "/docs/components/floating-navbar";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  expect((await request.get("/r/floating-navbar.json")).ok()).toBeTruthy();
});

test("reduced motion: navbar does not move on scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const nav = page.getByRole("navigation", { name: "Main" });
  const before = await nav.boundingBox();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  expect(await nav.boundingBox()).toEqual(before);
});

test("mobile: menu opens, Esc closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});
