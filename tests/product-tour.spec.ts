import { expect, test } from "@playwright/test";

const url = "/docs/components/product-tour";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Start tour" }).first()).toBeVisible();
  expect((await request.get("/r/product-tour.json")).ok()).toBeTruthy();
});

test("opens, steps through with the keyboard, closes with Escape and restores focus", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const opener = page.getByRole("button", { name: "Start tour" }).first();
  await opener.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading", { name: "Welcome to Acme" })).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(dialog.getByRole("heading", { name: "Search everything" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("last step shows Done and completes", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Start tour" }).first().click();
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Done" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("reduced motion: card does not drift between steps", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Start tour" }).first().click();
  await page.getByRole("button", { name: "Next" }).click();
  const a = await page.getByRole("dialog").boundingBox();
  await page.waitForTimeout(80);
  const b = await page.getByRole("dialog").boundingBox();
  expect(Math.abs(a!.x - b!.x) + Math.abs(a!.y - b!.y)).toBeLessThan(1);
});

test("mobile viewport: card stays inside the screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(url);
  await page.getByRole("button", { name: "Start tour" }).first().click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.waitForTimeout(600);
  const box = await page.getByRole("dialog").boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});
