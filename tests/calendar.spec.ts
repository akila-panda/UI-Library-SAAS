import { expect, test } from "@playwright/test";

const url = "/docs/components/calendar";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("grid").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Today" }).first()).toBeVisible();
  expect((await request.get("/r/calendar.json")).ok()).toBeTruthy();
});

test("keyboard: arrows move focus between days", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const cell = page.locator('[role="gridcell"][tabindex="0"]').first();
  await cell.focus();
  const before = await cell.getAttribute("data-date");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[role="gridcell"][tabindex="0"]').first()).not.toHaveAttribute("data-date", before!);
});

test("reduced motion: month change does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Next month" }).first().click();
  const x = await page.locator('[data-slot="calendar-panel"]').last().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41);
  expect(x).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
