import { expect, test } from "@playwright/test";

const url = "/docs/components/combobox";

test("renders, opens by keyboard and selects", async ({ page, request }) => {
  await page.goto(url);
  const field = page.getByRole("combobox", { name: /framework/i });
  await expect(field).toBeVisible();
  await field.focus();
  await page.keyboard.press("ArrowDown");
  await expect(field).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.type("remi");
  await page.keyboard.press("Enter");
  await expect(field).toHaveAttribute("aria-expanded", "false");
  await expect(field).toContainText("Remix");
  expect((await request.get("/r/combobox.json")).ok()).toBeTruthy();
});

test("multiple: chips can be removed", async ({ page }) => {
  await page.goto(url);
  const remove = page.getByRole("button", { name: "Remove Amara Okafor" });
  await expect(remove).toBeVisible();
  await remove.click();
  await expect(remove).toHaveCount(0);
});

test("reduced motion: chips do not scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Remove Diego Marín" }).click();
  const chip = page.getByRole("button", { name: "Remove Hana Sato" }).locator("..");
  const t = await chip.evaluate((el) => getComputedStyle(el).transform);
  expect(t === "none" || /matrix\(1, 0, 0, 1/.test(t)).toBeTruthy();
});

test("mobile viewport: popover stays inside the screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await page.getByRole("combobox", { name: /framework/i }).click();
  const box = await page.getByRole("listbox").boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});
