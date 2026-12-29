import { expect, test } from "@playwright/test";

const url = "/docs/components/pro-settings-team";

test("renders members and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Team members", level: 2 })).toBeVisible();
  await expect(page.getByText("4 of 6 seats used")).toBeVisible();
  await expect(page.getByText("Invited")).toBeVisible();
  expect((await request.get("/r/pro-settings-team.json")).ok()).toBeTruthy();
});

test("invite validates, errors, then adds a pending member", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByText("Enter a valid email address.")).toBeVisible();
  await page.getByLabel("Email address").fill("fail@example.com");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByText("We couldn\u2019t send that invite.")).toBeVisible();
  await page.getByLabel("Email address").fill("sam@example.com");
  await page.getByRole("button", { name: "Send invite" }).click();
  await expect(page.getByText("Invite sent to sam@example.com.")).toBeVisible();
  await expect(page.getByText("5 of 6 seats used")).toBeVisible();
});

test("change role and remove with confirmation", async ({ page }) => {
  await page.goto(url);
  const select = page.getByLabel("Role for Hana Sato");
  await select.selectOption("viewer");
  await expect(select).toHaveValue("viewer");
  await page.getByRole("button", { name: "Remove Diego Marín" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Remove Diego Marín?" });
  await dialog.getByRole("button", { name: "Remove member" }).click();
  await expect(page.getByText("diego@example.com")).toHaveCount(0);
});

test("owner is locked", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Remove Amara Okafor" })).toHaveCount(0);
  await expect(page.getByLabel("Role for Amara Okafor")).toHaveCount(0);
});

test("reduced motion + mobile: no horizontal overflow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
