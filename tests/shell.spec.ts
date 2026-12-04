import { expect, test } from "@playwright/test";

const url = "/docs/components/shell";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Good morning, Maya" })).toBeVisible();
  expect((await request.get("/r/shell.json")).ok()).toBeTruthy();
});

test("desktop: sidebar collapses and keeps accessible names", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "off-canvas below lg");
  await page.goto(url);
  const toggle = page.getByRole("button", { name: "Collapse sidebar" });
  await toggle.click();
  await expect(page.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("link", { name: "Inbox" })).toBeVisible();
});

test("reduced motion: content does not slide on collapse", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "off-canvas below lg");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const main = page.getByRole("main");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  const early = (await main.boundingBox())!;
  await page.waitForTimeout(600);
  expect(await main.boundingBox()).toEqual(early);
});

test("mobile: off-canvas menu opens and Esc closes it", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await page.getByRole("button", { name: "Open navigation" }).tap();
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("link", { name: "Analytics" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation" })).toBeFocused();
});
