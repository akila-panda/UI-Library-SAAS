import { expect, test } from "@playwright/test";

const url = "/docs/pro/hero-integrations-hub";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1, name: /Connect the tools/ })).toBeVisible();
  await expect(page.getByRole("list", { name: "Supported integrations" }).getByRole("listitem")).toHaveCount(6);
  expect((await request.get("/r/hero-integrations-hub.json")).ok()).toBeTruthy();
});

test("pause button toggles", async ({ page }) => {
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Pause animation" }).first();
  await btn.click();
  await expect(page.getByRole("button", { name: "Play animation" }).first()).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion: hub does not move and no pause button", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const hub = page.getByRole("list", { name: "Supported integrations" }).first();
  await expect(hub).toBeVisible();
  await page.waitForTimeout(400);
  const a = await hub.getByRole("listitem").first().boundingBox();
  await page.waitForTimeout(300);
  expect(await hub.getByRole("listitem").first().boundingBox()).toEqual(a);
  await expect(page.getByRole("button", { name: /Pause animation/ })).toHaveCount(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
