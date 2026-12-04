import { expect, test } from "@playwright/test";

const url = "/docs/components/stepper";

test("renders, marks current step and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  const list = page.getByRole("list", { name: "Progress" }).first();
  await expect(list.locator("[aria-current='step']")).toContainText("Workspace");
  expect((await request.get("/r/stepper.json")).ok()).toBeTruthy();
});

test("keyboard: completed step is a button and activates with Enter", async ({ page }) => {
  await page.goto(url);
  const list = page.getByRole("list", { name: "Progress" }).first();
  await list.getByRole("button", { name: /Account/ }).focus();
  await page.keyboard.press("Enter");
  await expect(list.locator("[aria-current='step']")).toContainText("Account");
});

test("reduced motion: connector is set without transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.getByRole("list", { name: "Progress" }).first().locator("li").first().locator("span[aria-hidden] > span");
  await expect(fill).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 0\)|none/);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
