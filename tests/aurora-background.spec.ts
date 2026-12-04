import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/aurora-background";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Light that moves quietly" })).toBeVisible();
  expect((await request.get("/r/aurora-background.json")).ok()).toBeTruthy();
});

test("reduced motion: layers are static", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const name = await page.locator("[data-aurora-layer]").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(name).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

test("variants, grain and mask render", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('[data-variant="rays"]')).toBeVisible();
  await expect(page.locator('[data-variant="mesh"]')).toBeVisible();
  await expect(page.locator("[data-aurora-grain]").first()).toBeAttached();
  const mask = await page.locator('[data-variant="mesh"] [data-aurora-light]').evaluate((el) => getComputedStyle(el).maskImage);
  expect(mask).toContain("radial-gradient");
});

const moved = (els: Element[]) =>
  Math.max(...els.map((el) => {
    const m = new DOMMatrix(getComputedStyle(el).transform);
    return Math.hypot(m.m41, m.m42);
  }));

test("focusing the call to action draws a layer toward it", async ({ page }) => {
  await page.goto(url);
  const button = page.getByRole("button", { name: "Start building" });
  await button.scrollIntoViewIfNeeded();
  const layers = page.locator('[data-variant="aurora"] [data-aurora-lean]');
  await page.waitForTimeout(200);
  await button.focus();
  await expect.poll(() => layers.evaluateAll(moved)).toBeGreaterThan(2);
  await button.blur();
  await expect.poll(() => layers.evaluateAll(moved)).toBeLessThan(0.5);
});

test("interactive: a layer leans toward the pointer", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "fine pointers only");
  await page.goto(url);
  const host = page.locator('[data-variant="aurora"]');
  await host.scrollIntoViewIfNeeded();
  const box = (await host.boundingBox())!;
  await hydrated(host);
  // Listeners attach after hydration, so keep nudging the pointer until a layer leans.
  let step = 0;
  await expect
    .poll(async () => {
      await page.mouse.move(box.x + 30 + (step++ % 2) * 10, box.y + 30);
      return host.locator("[data-aurora-lean]").evaluateAll(moved);
    })
    .toBeGreaterThan(2);
});

test("reduced motion: no lean", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Start building" }).focus();
  await page.waitForTimeout(600);
  expect(await page.locator('[data-variant="aurora"] [data-aurora-lean]').evaluateAll(moved)).toBe(0);
});

test("off screen: animation pauses", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 300 });
  await page.goto(url);
  const host = page.locator('[data-variant="aurora"]');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(host).toHaveAttribute("data-aurora-paused", "true");
});
