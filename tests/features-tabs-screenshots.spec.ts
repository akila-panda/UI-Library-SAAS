import { expect, test } from "@playwright/test";

const url = "/docs/components/features-tabs-screenshots";

test("renders, switches with keyboard, registry item served", async ({ page, request }) => {
  await page.goto(url);
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(4);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toBeFocused();
  await expect(page.getByRole("tabpanel").getByRole("heading", { name: "Hand the busywork to a rule" })).toBeVisible();
  await page.keyboard.press("End");
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  expect((await request.get("/r/features-tabs-screenshots.json")).ok()).toBeTruthy();
});

test("reduced motion: no movement on tab change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("tab").nth(2).click();
  const heading = page.getByRole("tabpanel").getByRole("heading").first();
  await expect(heading).toBeVisible();
  expect(await heading.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: tabs scroll inside, page does not", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
