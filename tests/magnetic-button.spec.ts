import { expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/magnetic-button";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  expect((await request.get("/r/magnetic-button.json")).ok()).toBeTruthy();
});

test("reduced motion: button does not move", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width + 20, box.y + box.height / 2);
  await page.waitForTimeout(600);
  expect(await btn.boundingBox()).toEqual(box);
});

test("touch: button does not move", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  const before = await btn.boundingBox();
  await btn.tap();
  expect(await btn.boundingBox()).toEqual(before);
});

const translation = (el: Element) => {
  const m = new DOMMatrix(getComputedStyle(el).transform);
  return Math.hypot(m.m41, m.m42);
};

test("wrapper follows within its parent and is capped at 8px", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.goto(url);
  const visual = page.locator("[data-magnetic-visual]").first();
  await visual.scrollIntoViewIfNeeded();
  await hydrated(visual);
  const area = (await visual.locator("xpath=../..").boundingBox())!;
  // The pull starts after hydration, so keep nudging the pointer until it follows.
  let step = 0;
  await expect
    .poll(async () => {
      await page.mouse.move(area.x + 4 + (step++ % 2), area.y + 4);
      return visual.evaluate(translation);
    })
    .toBeGreaterThan(4);
  await page.waitForTimeout(800);
  expect(await visual.evaluate(translation)).toBeLessThanOrEqual(9);
});

test("pressing releases the magnet", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  await btn.scrollIntoViewIfNeeded();
  await hydrated(btn);
  const rest = (await btn.boundingBox())!;
  let step = 0;
  await expect
    .poll(async () => {
      await page.mouse.move(rest.x + rest.width - 4 - (step++ % 2), rest.y + rest.height / 2);
      return (await btn.boundingBox())!.x;
    })
    .toBeGreaterThan(rest.x + 2);
  await page.mouse.down();
  await expect
    .poll(async () => {
      const b = (await btn.boundingBox())!;
      return Math.abs(b.x + b.width / 2 - (rest.x + rest.width / 2));
    })
    .toBeLessThan(0.5);
  await page.mouse.up();
});

test("keyboard focus keeps the button still", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  await btn.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  const rest = (await btn.boundingBox())!;
  await page.mouse.move(rest.x + rest.width + 20, rest.y + rest.height / 2);
  await page.waitForTimeout(600);
  expect(await btn.boundingBox()).toEqual(rest);
});

test("loading: busy, named, focusable, spinner shown", async ({ page }) => {
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Save changes" });
  await expect(btn).toHaveAttribute("aria-busy", "true");
  await expect(btn).toHaveAttribute("aria-disabled", "true");
  await expect(btn.locator("[data-magnetic-spinner]")).toBeVisible();
  await btn.focus();
  await expect(btn).toBeFocused();
});
