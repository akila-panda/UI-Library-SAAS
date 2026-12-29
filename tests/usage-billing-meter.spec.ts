import { expect, test } from "@playwright/test";

const url = "/docs/components/usage-billing-meter";
const block = "[data-slot=usage-billing-meter]";

test("renders plan, meters and the estimate; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.locator(`${block} h2`).first()).toHaveText("Usage & billing");
  await expect(page.getByRole("meter")).toHaveCount(4);
  await expect(page.locator("[data-slot=usage-total]")).toHaveText("$65.00");
  expect((await request.get("/r/usage-billing-meter.json")).ok()).toBeTruthy();
});

test("meters expose a labelled value as text", async ({ page }) => {
  await page.goto(url);
  const api = page.getByRole("meter", { name: "API requests" });
  await expect(api).toHaveAttribute("aria-valuenow", "41200");
  await expect(api).toHaveAttribute("aria-valuetext", /41,200 of 50,000 requests, 82% used/);
});

test("status uses words, not only colour", async ({ page }) => {
  await page.goto(url);
  const items = page.locator("[data-status]");
  await expect(items.nth(0)).toContainText("Near limit");
  await expect(items.nth(2)).toContainText("Over limit");
  await expect(items.nth(3)).toContainText("Limit reached");
});

test("Add more updates the meter, the summary and the estimate", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[data-slot=usage-summary]")).toHaveText("3 of 5 meters need attention");
  await page.getByRole("button", { name: "Add more Team seats" }).click();
  await expect(page.locator("[data-slot=usage-summary]")).toHaveText("2 of 5 meters need attention");
  await expect(page.locator("[data-slot=usage-total]")).toHaveText("$49.00");
});

test("the filled bars are visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.locator("[data-slot=usage-fill]").first();
  await expect(fill).toHaveCSS("scale", /0\.8/);
});
