import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-faq-searchable";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  await expect(page.getByRole("button", { name: "How do I install a component?" })).toHaveAttribute("aria-expanded", "true");
  expect((await request.get("/r/pro-faq-searchable.json")).ok()).toBeTruthy();
});

test("search filters, highlights, announces count, and clears", async ({ page }) => {
  await page.goto(url);
  const box = page.getByRole("searchbox", { name: "Search questions" });
  await box.fill("dark");
  await expect(page.getByRole("status")).toHaveText("1 result");
  await expect(page.locator("mark").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /dark mode/i })).toHaveAttribute("aria-expanded", "true");
  await box.fill("zzzz");
  await expect(page.getByText("No matching questions")).toBeVisible();
  await box.press("Escape");
  await expect(box).toHaveValue("");
  await expect(page.getByRole("button", { name: "Is there a dark mode?" })).toBeVisible();
});

test("slash focuses the search box", async ({ page }) => {
  await page.goto(url);
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox", { name: "Search questions" })).toBeFocused();
});

test("reduced motion: answers do not clip or move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Is there a dark mode?" }).click();
  const panel = page.getByRole("region", { name: "Is there a dark mode?" }).locator("> div");
  expect(await panel.evaluate((el) => getComputedStyle(el).clipPath)).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
