import { expect, test } from "@playwright/test";

const url = "/docs/components/flip-words";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator("[data-flip-word]").first()).toBeVisible();
  expect((await request.get("/r/flip-words.json")).ok()).toBeTruthy();
});

test("reduced motion: word does not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const word = page.locator("[data-flip-word]").first();
  const first = await word.boundingBox();
  await page.waitForTimeout(3000);
  expect((await word.boundingBox())!.y).toBe(first!.y);
  expect(await word.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});

const roots = (page: import("@playwright/test").Page) => page.locator("[data-flip-root]");

test("width max: the slot never changes width and the underline shows", async ({ page }) => {
  await page.goto(url);
  const root = roots(page).nth(1);
  await root.scrollIntoViewIfNeeded();
  // Running (not paused) means hydrated and on screen, so the interval is ticking.
  await expect(root).toHaveAttribute("data-paused", "false", { timeout: 10_000 });
  const slot = root.locator("[data-flip-slot]");
  const before = (await slot.boundingBox())!.width;
  await expect(root.locator("[data-flip-word]").last()).toHaveText("dashboards", { timeout: 8000 });
  expect((await slot.boundingBox())!.width).toBeCloseTo(before, 0);
  await expect(root.locator("[data-flip-underline]")).toBeAttached();
});

test("live region announces only the settled word", async ({ page }) => {
  await page.goto(url);
  const root = roots(page).first();
  await root.scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-paused", "false", { timeout: 10_000 });
  const live = root.locator("[data-flip-live]");
  await expect(live).toHaveText("");
  await expect(live).toHaveText("accessible", { timeout: 8000 });
});

test("keyboard focus pauses rotation", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "keyboard test");
  await page.goto(url);
  const root = roots(page).first();
  await root.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(root).toHaveAttribute("data-paused", "true");
});

test("touch: tap toggles pause", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const root = roots(page).first();
  await root.scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-paused", "false", { timeout: 10_000 });
  await root.tap();
  await expect(root).toHaveAttribute("data-paused", "true");
  await root.tap();
  await expect(root).toHaveAttribute("data-paused", "false");
});

test("morph and typewriter change words", async ({ page }) => {
  await page.goto(url);
  const morph = roots(page).nth(2);
  await morph.scrollIntoViewIfNeeded();
  // Running (not paused) means hydrated and on screen, so the interval is ticking.
  await expect(morph).toHaveAttribute("data-paused", "false", { timeout: 10_000 });
  await expect(morph.locator("[data-flip-word]")).toContainText("develop", { timeout: 8000 });
  const type = roots(page).nth(3);
  await type.scrollIntoViewIfNeeded();
  await expect(type).toHaveAttribute("data-paused", "false", { timeout: 10_000 });
  await expect(type.locator("[data-flip-caret]")).toBeAttached();
  await expect(type.locator("[data-flip-word]")).toHaveText("commands", { timeout: 10_000 });
});
