import { expect, test } from "@playwright/test";

const url = "/docs/components/notification-centre";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: /Notifications, 3 unread/ }).first()).toBeVisible();
  expect((await request.get("/r/notification-centre.json")).ok()).toBeTruthy();
});

test("opens, marks one read and updates the bell, then dismisses", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: /Notifications, 3 unread/ }).first().click();
  const panel = page.getByRole("region", { name: "Notifications" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: /Mark "Deploy finished" as read/ }).click();
  await expect(page.getByRole("button", { name: /Notifications, 2 unread/ }).first()).toBeVisible();
  await panel.getByRole("button", { name: /Dismiss "Deploy finished"/ }).click();
  await expect(panel.getByText("Deploy finished")).toHaveCount(0);
});

test("Unread filter and Mark all as read", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: /Notifications, 3 unread/ }).first().click();
  const panel = page.getByRole("region", { name: "Notifications" });
  await panel.getByRole("button", { name: "Unread", exact: true }).click();
  await expect(panel.getByText("Payment failed")).toHaveCount(0);
  await panel.getByRole("button", { name: "Mark all as read" }).click();
  await expect(panel.getByText("You're all caught up.")).toBeVisible();
});

test("keyboard: arrows move between items, Escape closes and returns focus", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const bell = page.getByRole("button", { name: /Notifications, 3 unread/ }).first();
  await bell.click();
  const first = page.locator("[data-main]").first();
  await first.focus();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-main]").nth(1)).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("region", { name: "Notifications" })).toHaveCount(0);
  await expect(bell).toBeFocused();
});

test("reduced motion: items do not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: /Notifications, 3 unread/ }).first().click();
  const y = await page.locator("[data-main]").first().evaluate((el) => new DOMMatrix(getComputedStyle(el.closest("li")!).transform).m42);
  expect(y).toBe(0);
});

test("mobile viewport: panel fits the screen", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(url);
  await page.getByRole("button", { name: /Notifications, 3 unread/ }).first().click();
  const box = await page.getByRole("region", { name: "Notifications" }).boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(375);
});
