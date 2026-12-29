import { expect, test } from "@playwright/test";

const url = "/docs/components/settings-notifications";

test("toggles, shows the save bar and saves", async ({ page, request }) => {
  await page.goto(url);
  const mentionsPush = page.getByRole("switch", { name: "Mentions Push" });
  await expect(mentionsPush).toHaveAttribute("aria-checked", "true");
  await mentionsPush.focus();
  await page.keyboard.press("Space");
  await expect(mentionsPush).toHaveAttribute("aria-checked", "false");
  await expect(page.getByText("You have unsaved changes")).toBeVisible();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("You have unsaved changes")).toBeHidden();
  expect((await request.get("/r/settings-notifications.json")).ok()).toBeTruthy();
});

test("pause all disables every switch", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("switch", { name: "Pause all notifications" }).click();
  await expect(page.getByRole("switch", { name: "Mentions Email" })).toBeDisabled();
});

test("reduced motion: save bar appears without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("switch", { name: "Comments Email" }).click();
  const bar = page.getByText("You have unsaved changes").locator("xpath=..");
  await expect(bar).toBeVisible();
  expect(await bar.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
