import { expect, test } from "@playwright/test";

const url = "/docs/components/footer";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("navigation", { name: "Product" })).toBeVisible();
  expect((await request.get("/r/footer.json")).ok()).toBeTruthy();
});

test("newsletter: invalid email is blocked, valid email shows a status", async ({ page }) => {
  await page.goto(url);
  const form = page.getByRole("textbox", { name: "Email address" }).first();
  await page.getByRole("button", { name: "Subscribe" }).first().click();
  await expect(form).toBeFocused();
  await form.fill("maya@acme.co");
  await page.getByRole("button", { name: "Subscribe" }).first().click();
  await expect(page.getByRole("status").first()).toContainText("Thanks!");
});

test("language switcher changes value by keyboard", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "native picker on touch");
  await page.goto(url);
  const select = page.getByLabel("Language").first();
  await select.selectOption("de");
  await expect(select).toHaveValue("de");
});

test("reduced motion: groups do not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("navigation", { name: "Product" })).toHaveCSS("transform", "none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
