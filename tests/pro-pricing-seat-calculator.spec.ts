import { expect, test } from "@playwright/test";

const url = "/docs/pro/pricing-seat-calculator";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2, name: /Price it for your team/ })).toBeVisible();
  expect((await request.get("/r/pricing-seat-calculator.json")).ok()).toBeTruthy();
});

test("seats and billing update the total", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const section = page.locator("section").first();
  const seats = section.getByLabel("Seats", { exact: true }).first();
  await seats.fill("10");
  await seats.blur();
  await section.getByRole("button", { name: "Add a seat" }).click();
  await expect(seats).toHaveValue("11");
  await section.getByText("Monthly", { exact: true }).click();
  await expect(section.getByText(/Billed .* yearly/)).toHaveCount(0);
});

test("reduced motion: heading settles without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const h = page.getByRole("heading", { level: 2 }).first();
  await expect(h).toBeVisible();
  await page.waitForTimeout(400);
  const a = await h.boundingBox();
  await page.waitForTimeout(300);
  expect(await h.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
