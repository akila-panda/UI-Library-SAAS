import { expect, test } from "@playwright/test";

const url = "/docs/components/contact-booking";

async function pickFirstSlot(page: import("@playwright/test").Page) {
  const day = page.getByRole("grid").locator("button:not([disabled])").filter({ hasNot: page.locator("[aria-hidden]") }).first();
  await day.click();
  await page.getByRole("group", { name: "Available times" }).getByRole("button").first().click();
}

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Select a date" }).first()).toBeVisible();
  expect((await request.get("/r/contact-booking.json")).ok()).toBeTruthy();
});

test("full flow: date, time, details, confirmation", async ({ page }) => {
  await page.goto(url);
  await pickFirstSlot(page);
  await expect(page.getByRole("heading", { name: "Your details" })).toBeFocused();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter your name." })).toBeVisible();
  await page.getByLabel("Name").fill("Ada Lovelace");
  await page.getByLabel("Email").fill("ada@company.com");
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByRole("heading", { name: "You're booked" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Add to calendar" })).toBeVisible();
});

test("keyboard: arrows move between days", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hardware keyboard");
  await page.goto(url);
  const cur = page.locator('[data-t][tabindex="0"]');
  const before = await cur.getAttribute("data-t");
  await cur.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-t][tabindex="0"]')).not.toHaveAttribute("data-t", before!);
});

test("reduced motion: step change does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await pickFirstSlot(page);
  const x = await page.getByRole("heading", { name: "Your details" }).evaluate((el) => new DOMMatrix(getComputedStyle(el.closest("form")!.parentElement!).transform).m41);
  expect(x).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
