import { expect, test } from "@playwright/test";

const url = "/docs/components/dialog";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Center" }).first()).toBeVisible();
  expect((await request.get("/r/dialog.json")).ok()).toBeTruthy();
});

test("opens, traps focus, closes on Esc and returns focus", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Center" }).first();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("reduced motion: sheet does not slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Sheet" }).first().click();
  const x = await page.getByRole("dialog").evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  expect(x).toBe(0);
});

test("mobile viewport: center becomes a bottom drawer", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(url);
  await page.getByRole("button", { name: "Center" }).first().click();
  await expect(page.getByRole("dialog")).toHaveAttribute("data-variant", "drawer");
});
