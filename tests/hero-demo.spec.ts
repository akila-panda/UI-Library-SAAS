import { expect, test } from "@playwright/test";

const url = "/docs/components/hero-demo";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1, name: /whole product in one minute/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Pause video|Play video/ })).toBeVisible();
  expect((await request.get("/r/hero-demo.json")).ok()).toBeTruthy();
});

test("reduced motion: video does not autoplay and tilt does not move", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Play video" })).toBeVisible();
  expect(await page.locator("video").first().evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  const frame = page.getByRole("img", { name: /Product screenshot/ });
  await frame.scrollIntoViewIfNeeded();
  const before = await frame.boundingBox();
  const box = before!;
  await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.1);
  await page.waitForTimeout(600);
  expect(await frame.boundingBox()).toEqual(before);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
