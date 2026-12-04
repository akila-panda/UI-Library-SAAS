import { expect, test } from "@playwright/test";

const url = "/docs/components/tooltip";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "top", exact: true }).first()).toBeVisible();
  expect((await request.get("/r/tooltip.json")).ok()).toBeTruthy();
});

test("opens on focus and closes on Escape", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "top", exact: true }).first();
  await trigger.focus();
  await expect(page.getByRole("tooltip").first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
});

test("reduced motion: tooltip does not scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "top", exact: true }).first().focus();
  const t = await page.locator('[data-side]').first().evaluate((el) => getComputedStyle(el).transform);
  expect(["none", "matrix(1, 0, 0, 1, 0, 0)"]).toContain(t);
});

test("mobile viewport: stays inside the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(url);
  await page.getByRole("button", { name: "left", exact: true }).first().focus();
  const box = await page.getByRole("tooltip").first().boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});
