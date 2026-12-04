import { expect, test } from "@playwright/test";

const url = "/docs/components/faq";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByRole("button", { name: "How do I install a component?" }).first()).toHaveAttribute("aria-expanded", "true");
  expect((await request.get("/r/faq.json")).ok()).toBeTruthy();
});

test("keyboard: Enter toggles an item", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari");
  await page.goto(url);
  const trigger = page.getByRole("button", { name: "Is motion accessible?" }).first();
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("reduced motion: rows below do not slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const open = page.getByRole("button", { name: "Does it work with my existing theme?" }).first();
  const below = page.getByRole("button", { name: "Is motion accessible?" }).first();
  await open.scrollIntoViewIfNeeded();
  await open.click();
  const first = await below.boundingBox();
  await page.waitForTimeout(600);
  expect(await below.boundingBox()).toEqual(first);
});

test("mobile: no horizontal page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
