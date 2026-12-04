import { expect, test } from "@playwright/test";

const url = "/docs/components/empty-state";
const slot = "[data-slot=empty-state]";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "No projects yet" })).toBeVisible();
  await expect(page.getByRole("button", { name: "New project" })).toBeVisible();
  expect((await request.get("/r/empty-state.json")).ok()).toBeTruthy();
});

test("action is the first focusable element", async ({ page }) => {
  await page.goto(url);
  const firstIsAction = await page
    .locator(slot)
    .first()
    .evaluate((el) => {
      const first = el.querySelector<HTMLElement>("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])");
      return first?.textContent?.trim() === "New project";
    });
  expect(firstIsAction).toBe(true);
});

test("reduced motion: artwork does not scale", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const art = page.locator("[data-slot=empty-state-illustration]").first();
  await expect(art).toBeVisible();
  const transforms = await art.locator("span").evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
  expect(transforms.every((t) => t === "none")).toBe(true);
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "No projects yet" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});
