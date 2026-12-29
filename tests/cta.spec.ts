import { expect, test } from "@playwright/test";

const url = "/docs/components/cta";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Ship your next release with confidence" })).toBeVisible();
  expect((await request.get("/r/cta.json")).ok()).toBeTruthy();
});

test("actions are links and keyboard focusable", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const link = page.getByRole("link", { name: "Start free trial" });
  await link.focus();
  await expect(link).toBeFocused();
  await expect(link).toHaveAttribute("href", "#start");
});

test("reduced motion: content does not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Ready when you are" }).locator("..")).toHaveCSS("transform", "none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
