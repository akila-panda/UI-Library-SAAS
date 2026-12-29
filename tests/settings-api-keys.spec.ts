import { expect, test } from "@playwright/test";

const url = "/docs/components/settings-api-keys";

test("creates a key, shows the secret once, then revokes", async ({ page, request }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Create key" }).click();
  await page.getByRole("button", { name: "Create key" }).last().click();
  await expect(page.getByRole("alert").first()).toHaveText("Enter a name for this key.");
  await page.getByLabel("Name").fill("Staging");
  await page.getByRole("checkbox", { name: /^Read/ }).check();
  await page.getByRole("button", { name: "Create key" }).last().click();
  await expect(page.getByRole("heading", { name: "Copy your new key now" })).toBeFocused();
  await expect(page.getByLabel("New API key")).toHaveValue(/^sk_live_/);
  await page.getByRole("button", { name: "I've saved it" }).click();
  await expect(page.getByLabel("New API key")).toBeHidden();
  await page.getByRole("button", { name: "Revoke: Staging" }).click();
  await page.getByRole("button", { name: "Confirm revoke: Staging" }).click();
  await expect(page.getByText("Staging")).toBeHidden();
  expect((await request.get("/r/settings-api-keys.json")).ok()).toBeTruthy();
});

test("revoke can be cancelled and focus returns", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Revoke: CI pipeline" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("button", { name: "Revoke: CI pipeline" })).toBeFocused();
});

test("reduced motion: new row appears without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Create key" }).click();
  await page.getByLabel("Name").fill("Reduced");
  await page.getByRole("checkbox", { name: /^Read/ }).check();
  await page.getByRole("button", { name: "Create key" }).last().click();
  const row = page.getByRole("listitem").filter({ hasText: "Reduced" }).first();
  await expect(row).toBeVisible();
  expect(await row.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: rows stack, no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
