import { expect, test, type Page } from "@playwright/test";

const url = "/docs/components/border-beam";

const card = (page: Page, id: string) => page.getByTestId(id);
const ring = (page: Page, id: string) => card(page, id).locator(".ui-bb");

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Default" })).toBeVisible();
  await expect(page.locator(".ui-bb-layer").first()).toBeAttached();
  expect((await request.get("/r/border-beam.json")).ok()).toBeTruthy();
});

test("reduced motion: static border, no rotating layer", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator(".ui-bb-layer")).toHaveCount(0);
  await expect(ring(page, "bb-default")).toHaveAttribute("data-state", "static");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("follows the parent radius exactly: pill and square", async ({ page }) => {
  await page.goto(url);
  for (const id of ["bb-pill", "bb-square"]) {
    const radii = await ring(page, id).evaluate((el) => [
      getComputedStyle(el).borderTopLeftRadius,
      getComputedStyle(el.parentElement!).borderTopLeftRadius,
    ]);
    expect(radii[0]).toBe(radii[1]);
  }
  expect(await ring(page, "bb-square").evaluate((el) => getComputedStyle(el).borderTopLeftRadius)).toBe("0px");
});

test("variants and beams: shine, trail and two beams render", async ({ page }) => {
  await page.goto(url);
  await expect(ring(page, "bb-shine")).toHaveAttribute("data-variant", "shine");
  await expect(ring(page, "bb-shine")).toHaveAttribute("data-mode", /angle|rotate/);
  await expect(ring(page, "bb-shine").locator(".ui-bb-layer")).toHaveCount(1);
  await expect(ring(page, "bb-trail")).toHaveAttribute("data-variant", "trail");
  await expect(ring(page, "bb-trail").locator(".ui-bb-layer")).toHaveCount(2);
});

test("trigger hover: hidden until hovered, then plays", async ({ page }) => {
  await page.goto(url);
  const c = card(page, "bb-hover");
  await c.scrollIntoViewIfNeeded();
  await expect(ring(page, "bb-hover")).toHaveCSS("opacity", "0");
  await c.hover();
  await expect(ring(page, "bb-hover")).toHaveCSS("opacity", "1");
  await expect(ring(page, "bb-hover")).toHaveAttribute("data-state", "running");
  await page.mouse.move(0, 0);
  await expect(ring(page, "bb-hover")).toHaveCSS("opacity", "0");
});

test("trigger focus: one lap on keyboard focus, then a static hairline", async ({ page }) => {
  await page.goto(url);
  const c = card(page, "bb-focus");
  await c.scrollIntoViewIfNeeded();
  await expect(ring(page, "bb-focus")).toHaveCSS("opacity", "0");
  await c.focus();
  await expect(ring(page, "bb-focus")).toHaveCSS("opacity", "1");
  await expect(ring(page, "bb-focus")).toHaveAttribute("data-state", "settled", { timeout: 3000 });
  await expect(ring(page, "bb-focus").locator("[data-settled]")).toBeVisible();
  await expect(ring(page, "bb-focus").locator(".ui-bb-layer")).toHaveCount(0);
  await c.blur();
  await expect(ring(page, "bb-focus")).toHaveCSS("opacity", "0");
});

test("once: runs a single lap, reports completion, then hides", async ({ page }) => {
  await page.goto(url);
  await card(page, "bb-once").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: /laps: 1/ })).toBeVisible({ timeout: 5000 });
  await expect(ring(page, "bb-once")).toHaveAttribute("data-state", "done");
  await expect(ring(page, "bb-once")).toHaveCSS("opacity", "0");
});

test("pauses when scrolled out of view", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(url);
  await card(page, "bb-default").scrollIntoViewIfNeeded();
  await expect(ring(page, "bb-default")).toHaveAttribute("data-state", "running");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(ring(page, "bb-default")).toHaveAttribute("data-state", "paused");
});
