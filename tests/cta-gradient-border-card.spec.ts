import { expect, test } from "@playwright/test";

const url = "/docs/components/cta-gradient-border-card";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Ship your next page before lunch" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Get started free" })).toBeVisible();
  expect((await request.get("/r/cta-gradient-border-card.json")).ok()).toBeTruthy();
});

test("keyboard: action links and loop pause", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari");
  await page.goto(url);
  const link = page.getByRole("link", { name: "Get started free" });
  await link.focus();
  await expect(link).toBeFocused();
  const loop = page.getByTestId("cta-loop");
  await loop.scrollIntoViewIfNeeded();
  const pause = loop.getByRole("button", { name: "Pause" });
  await pause.focus();
  await page.keyboard.press("Enter");
  await expect(loop.getByRole("button", { name: "Play" })).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion: no pause button and layout does not move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const loop = page.getByTestId("cta-loop");
  await loop.scrollIntoViewIfNeeded();
  await expect(loop.getByRole("button")).toHaveCount(0);
  const link = loop.getByRole("link", { name: "Create your account" });
  const before = await link.boundingBox();
  await page.waitForTimeout(600);
  expect(await link.boundingBox()).toEqual(before);
});

test("mobile: no horizontal page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
