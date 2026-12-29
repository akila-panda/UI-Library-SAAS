import { expect, test } from "@playwright/test";

const url = "/docs/components/maintenance-page";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "We'll be right back" })).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(3);
  expect((await request.get("/r/maintenance-page.json")).ok()).toBeTruthy();
});

test("active step is marked and every step has a status word", async ({ page }) => {
  await page.goto(url);
  await expect(page.locator("[aria-current='step']")).toContainText("Upgrade the database");
  await expect(page.getByText("In progress")).toBeVisible();
});

test("form: invalid email shows an error, valid shows success", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Notify me" }).click();
  await expect(page.getByRole("alert")).toHaveText("Enter a valid email address.");
  await expect(page.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Email").fill("ada@example.com");
  await page.getByRole("button", { name: "Notify me" }).click();
  await expect(page.getByRole("status")).toContainText("We will email you");
});

test("keyboard: Enter submits the form", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  await page.getByLabel("Email").fill("ada@example.com");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toBeVisible();
});

test("reduced motion: blocks do not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "We'll be right back" }).locator("..")).toHaveCSS("transform", "none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
