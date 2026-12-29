import { expect, test } from "@playwright/test";

const url = "/docs/components/logo-cloud";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("link", { name: "Kelvora" }).first()).toBeVisible();
  expect((await request.get("/r/logo-cloud.json")).ok()).toBeTruthy();
});

test("marquee: pause button toggles and the copy is hidden from assistive tech", async ({ page }) => {
  await page.goto(url);
  const pause = page.getByRole("button", { name: "Pause logo scroll" });
  await pause.click();
  await expect(page.getByRole("button", { name: "Play logo scroll" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("ul[aria-hidden='true']").first()).toBeAttached();
});

test("logo color returns on keyboard focus", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const link = page.getByRole("link", { name: "Kelvora" }).first();
  await link.focus();
  await expect(link).toHaveCSS("opacity", "1");
});

test("reduced motion: marquee is a static scrollable row", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("button", { name: /logo scroll/ })).toHaveCount(0);
  await expect(page.locator("div[role='region'][tabindex='0']")).toBeVisible();
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
