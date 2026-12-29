import { expect, test } from "@playwright/test";

const url = "/docs/pro/testimonials-quote-carousel";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect((await request.get("/r/testimonials-quote-carousel.json")).ok()).toBeTruthy();
});

test("keyboard and buttons change the slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const region = page.getByRole("region", { name: "Customer testimonials" }).first();
  await expect(region.getByRole("group")).toHaveAttribute("aria-label", "1 of 4");
  await region.getByRole("button", { name: "Next testimonial" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(region.getByRole("group")).toHaveAttribute("aria-label", "2 of 4");
  await region.getByRole("button", { name: "Go to testimonial 4" }).click();
  await expect(region.getByRole("group")).toHaveAttribute("aria-label", "4 of 4");
});

test("auto-advance has a pause control", async ({ page }) => {
  await page.goto(url);
  const pause = page.getByRole("button", { name: "Pause automatic rotation" }).first();
  await pause.click();
  await expect(pause).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion: content does not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h = page.getByRole("heading", { level: 2 }).first();
  await expect(h).toBeVisible();
  await page.waitForTimeout(400);
  const a = await h.boundingBox();
  await page.waitForTimeout(300);
  expect(await h.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
