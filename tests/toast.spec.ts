import { expect, test } from "@playwright/test";

const url = "/docs/components/toast";
const toastEl = "[data-sonner-toast]";

test("renders, shows a toast and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Success" }).first().click();
  await expect(page.locator(toastEl).first()).toBeVisible();
  await expect(page.locator(toastEl).first()).toContainText("Changes saved");
  expect((await request.get("/r/toast.json")).ok()).toBeTruthy();
});

test("reduced motion: toasts fade only, nothing slides", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Error" }).first().click();
  const toast = page.locator(toastEl).first();
  await expect(toast).toBeVisible();
  await expect(toast).toHaveCSS("transition-property", "opacity");
});

test("mobile viewport: toast fits the screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await page.getByRole("button", { name: "Success" }).first().click();
  const toast = page.locator(toastEl).first();
  await expect(toast).toBeVisible();
  const box = (await toast.boundingBox())!;
  const vw = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(vw);
});
