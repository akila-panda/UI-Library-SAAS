import { expect, test } from "@playwright/test";

const url = "/docs/components/date-picker";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Due date" })).toBeVisible();
  expect((await request.get("/r/date-picker.json")).ok()).toBeTruthy();
});

test("single: pick a date, popover closes, focus returns", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Due date" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Choose date" });
  await expect(dialog).toBeVisible();
  await dialog.locator('[aria-current="date"]').click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).not.toContainText("Due date");
});

test("keyboard: arrows move focus, Esc closes", async ({ page }) => {
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Blackout dates" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Choose date" });
  const before = await page.evaluate(() => document.activeElement?.getAttribute("aria-label"));
  await page.keyboard.press("ArrowDown");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).not.toBe(before);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("reduced motion: popover does not scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Report period" }).click();
  await expect(page.getByRole("dialog", { name: "Choose date" })).toHaveCSS("transform", "none");
});

test("mobile viewport: popover stays inside the screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await page.getByRole("button", { name: "Report period" }).tap();
  const box = (await page.getByRole("dialog", { name: "Choose date" }).boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
});
