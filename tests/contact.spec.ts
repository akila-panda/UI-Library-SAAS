import { expect, test } from "@playwright/test";

const url = "/docs/components/contact";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Let’s talk" })).toBeVisible();
  expect((await request.get("/r/contact.json")).ok()).toBeTruthy();
});

test("validation errors, then success is announced and focused", async ({ page }) => {
  await page.goto(url);
  const form = page.locator("form").first();
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(form.getByText("Enter your name")).toBeVisible();
  await expect(form.getByLabel("Email")).toHaveAttribute("aria-invalid", "true");
  await form.getByLabel("Name").fill("Ada Lovelace");
  await form.getByLabel("Email").fill("ada@example.com");
  await form.getByLabel("Topic").selectOption("Sales");
  await form.getByLabel("Message").fill("I would like to talk about a project.");
  await form.getByRole("button", { name: "Send message" }).click();
  const status = page.getByRole("status").first();
  await expect(status).toContainText("Message sent");
  await expect(status).toBeFocused();
});

test("keyboard: Tab order skips the honeypot", async ({ page }) => {
  await page.goto(url);
  await page.locator("form").first().getByLabel("Message").focus();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Send message" }).first()).toBeFocused();
});

test("reduced motion: success check is not clipped", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const form = page.locator("form").first();
  await form.getByLabel("Name").fill("Ada Lovelace");
  await form.getByLabel("Email").fill("ada@example.com");
  await form.getByLabel("Topic").selectOption("Sales");
  await form.getByLabel("Message").fill("I would like to talk about a project.");
  await form.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("status").first().locator("svg")).toHaveCSS("clip-path", /none|inset\(0(px|%)? 0(px|%)? 0(px|%)? 0(px|%)?\)/);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
