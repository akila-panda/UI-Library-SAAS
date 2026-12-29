import { expect, test } from "@playwright/test";

const url = "/docs/components/auth-onboarding";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Create your account" }).first()).toBeVisible();
  expect((await request.get("/r/auth-onboarding.json")).ok()).toBeTruthy();
});

test("step 1 validates before continuing and focuses the first invalid field", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByLabel("Name")).toBeFocused();
  await expect(page.getByRole("alert").filter({ hasText: "Enter your name." })).toBeVisible();
});

test("full flow reaches the done screen and Back keeps data", async ({ page }) => {
  await page.goto(url);
  await page.getByLabel("Name").fill("Ada Lovelace");
  await page.getByLabel("Work email").fill("ada@company.com");
  await page.getByLabel("Password").fill("Abcdefgh1!xyz");
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "Set up your workspace" })).toBeFocused();
  await page.getByLabel("Workspace name").fill("Acme Inc");
  await expect(page.getByLabel("Workspace URL")).toHaveValue("acme-inc");
  await page.getByText("2–10").click();
  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Name")).toHaveValue("Ada Lovelace");
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Ship faster").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Email address").fill("sam@company.com");
  await page.getByRole("button", { name: "Add" }).click();
  await expect(page.getByRole("button", { name: "Remove sam@company.com" })).toBeVisible();
  await page.getByRole("button", { name: /Send 1 invite/ }).click();
  await expect(page.getByRole("heading", { name: "You're all set" })).toBeVisible();
});

test("reduced motion: pane does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const x = await page.getByRole("heading", { name: "Create your account" }).evaluate((el) => new DOMMatrix(getComputedStyle(el.closest("form")!.parentElement!).transform).m41);
  expect(x).toBe(0);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
