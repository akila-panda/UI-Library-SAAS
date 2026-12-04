import { expect, test } from "@playwright/test";

const url = "/docs/components/testimonials";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Loved by teams that ship" })).toBeVisible();
  await expect(page.getByRole("figure").first()).toBeVisible();
  expect((await request.get("/r/testimonials.json")).ok()).toBeTruthy();
});

test("reduced motion: marquee is static and scrollable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const marquee = page.getByTestId("testimonials-marquee");
  await marquee.scrollIntoViewIfNeeded();
  const card = marquee.getByRole("figure").first();
  const before = await card.boundingBox();
  await page.waitForTimeout(600);
  expect(await card.boundingBox()).toEqual(before);
  await expect(marquee.getByRole("button", { name: "Pause" })).toHaveCount(0);
  await expect(marquee.getByRole("region", { name: "Testimonials" }).first()).toBeVisible();
});

test("marquee pauses on request", async ({ page }) => {
  await page.goto(url);
  const marquee = page.getByTestId("testimonials-marquee");
  await marquee.scrollIntoViewIfNeeded();
  const pause = marquee.getByRole("button", { name: "Pause" });
  await pause.click();
  await expect(marquee.getByRole("button", { name: "Play" })).toHaveAttribute("aria-pressed", "true");
  const card = marquee.getByRole("figure").first();
  const before = await card.boundingBox();
  await page.waitForTimeout(600);
  expect(await card.boundingBox()).toEqual(before);
});

test("mobile: no horizontal page overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
