import { expect, test } from "@playwright/test";

const url = "/docs/components/waitlist";

test("renders, validates and confirms", async ({ page, request }) => {
  await page.goto(url);
  const form = page.locator("form").first();
  const email = form.getByLabel("Email address");
  await form.getByRole("button", { name: "Join the waitlist" }).click();
  await expect(page.getByRole("alert").first()).toHaveText("Enter your email address.");
  await email.fill("nope");
  await form.getByRole("button", { name: "Join the waitlist" }).click();
  await expect(page.getByRole("alert").first()).toHaveText("Enter a valid email address.");
  await email.fill("ada@example.com");
  await form.getByRole("button", { name: "Join the waitlist" }).click();
  await expect(page.getByRole("heading", { name: "You're on the list" }).first()).toBeFocused();
  expect((await request.get("/r/waitlist.json")).ok()).toBeTruthy();
});

test("reduced motion: no confetti canvas, no movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const form = page.locator("form").first();
  await form.getByLabel("Email address").fill("ada@example.com");
  await form.getByRole("button", { name: "Join the waitlist" }).click();
  const done = page.getByRole("status").first();
  await expect(done).toBeVisible();
  expect(await done.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("mobile viewport: form fits", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const box = await page.locator("form").first().boundingBox();
  expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
