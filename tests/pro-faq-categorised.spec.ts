import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-faq-categorised";

test("renders tabs and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("tab", { name: /^All/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab")).toHaveCount(4);
  expect((await request.get("/r/pro-faq-categorised.json")).ok()).toBeTruthy();
});

test("switching category shows its questions; keyboard roves tabs", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(url);
  await page.getByRole("tab", { name: /^Billing/ }).click();
  await expect(page.getByRole("button", { name: "Can I get a refund?" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await expect(page.getByRole("tab", { name: /^Technical/ })).toBeFocused();
  await expect(page.getByRole("tab", { name: /^Technical/ })).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(page.getByRole("tab", { name: /^All/ })).toBeFocused();
});

test("accordion opens and closes", async ({ page }) => {
  await page.goto(url);
  const q = page.getByRole("button", { name: "Is it open source?" });
  await q.click();
  await expect(q).toHaveAttribute("aria-expanded", "true");
  await q.click();
  await expect(q).toHaveAttribute("aria-expanded", "false");
});

test("reduced motion: panel content does not move on switch", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("tab", { name: /^Billing/ }).click();
  const panel = page.getByRole("tabpanel");
  await page.waitForTimeout(400);
  const a = await panel.boundingBox();
  await page.waitForTimeout(300);
  expect(await panel.boundingBox()).toEqual(a);
});

test("mobile viewport: no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
