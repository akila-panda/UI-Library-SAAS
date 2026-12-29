import { expect, test } from "@playwright/test";

const url = "/docs/components/features-sticky-story";

test("renders steps and updates the active step on scroll", async ({ page, request }, info) => {
  await page.goto(url);
  const steps = page.getByRole("listitem").filter({ has: page.getByRole("heading", { level: 3 }) });
  await expect(steps).toHaveCount(4);
  if (info.project.name !== "mobile-safari") {
    await steps.nth(2).scrollIntoViewIfNeeded();
    await expect(steps.nth(2)).toHaveAttribute("aria-current", "step");
  }
  expect((await request.get("/r/features-sticky-story.json")).ok()).toBeTruthy();
});

test("reduced motion: no rail fill, no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const heading = page.getByRole("heading", { name: "Connect your data" });
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeVisible();
  expect(await heading.evaluate((el) => getComputedStyle(el.parentElement!).transform)).toBe("none");
});

test("mobile viewport: visuals inline, no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole("img", { name: "Grid of connected apps" })).toBeVisible();
});
