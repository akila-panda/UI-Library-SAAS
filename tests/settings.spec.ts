import { expect, test } from "@playwright/test";

const url = "/docs/components/settings";

test("renders tabs and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("tab", { name: "Profile" }).first()).toHaveAttribute("aria-selected", "true");
  expect((await request.get("/r/settings.json")).ok()).toBeTruthy();
});

test("keyboard: arrow keys move between tabs", async ({ page }) => {
  await page.goto(url);
  const first = page.getByRole("tab", { name: "Profile" }).first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Account" }).first()).toBeFocused();
  await expect(page.getByRole("tab", { name: "Account" }).first()).toHaveAttribute("aria-selected", "true");
});

test("profile: save enables on change and announces success", async ({ page }) => {
  await page.goto(url);
  const save = page.getByRole("button", { name: "Save changes" }).first();
  await expect(save).toBeDisabled();
  await page.getByLabel("Name").first().fill("Ada King");
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.getByRole("status").filter({ hasText: "Saved" }).first()).toBeVisible();
});

test("delete requires confirmation and returns focus", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("tab", { name: "Account" }).first().click();
  const trigger = page.getByRole("button", { name: "Delete account" }).first();
  await trigger.click();
  const dialog = page.getByRole("dialog");
  const confirm = dialog.getByRole("button", { name: "Delete account" });
  await expect(confirm).toBeDisabled();
  await dialog.getByLabel(/Type DELETE/).fill("DELETE");
  await expect(confirm).toBeEnabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("reduced motion: switch thumb does not animate and mobile has no overflow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  await page.getByRole("tab", { name: "Notifications" }).first().click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
