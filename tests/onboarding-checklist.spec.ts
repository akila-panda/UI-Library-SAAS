import { expect, test } from "@playwright/test";

const url = "/docs/components/onboarding-checklist";

test("renders steps, progress and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Get started" })).toBeVisible();
  await expect(page.getByRole("checkbox")).toHaveCount(5);
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "1 of 5 done");
  expect((await request.get("/r/onboarding-checklist.json")).ok()).toBeTruthy();
});

test("the first open step is marked Next and shows its action", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByRole("listitem").filter({ hasText: "Invite a teammate" })).toContainText("Next");
  await expect(page.getByRole("button", { name: "Invite people" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Create your workspace" })).toHaveCount(0);
});

test("checking a step updates progress and announces it", async ({ page }) => {
  await page.goto(url);
  await page.getByLabel("Invite a teammate").check();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "2");
  await expect(page.getByRole("status")).toHaveText("Invite a teammate completed. 2 of 5 done.");
  await expect(page.getByRole("button", { name: "Invite people" })).toHaveCount(0);
  await page.getByLabel("Invite a teammate").uncheck();
  await expect(page.getByRole("status")).toContainText("marked as not done");
});

test("completing every step shows the done state", async ({ page }) => {
  await page.goto(url);
  for (const n of ["Invite a teammate", "Connect your data", "Build your first report", "Turn on weekly summaries"]) await page.getByLabel(n).check();
  await expect(page.getByRole("heading", { name: "You're all set" })).toBeVisible();
  await expect(page.getByText("Next", { exact: true })).toHaveCount(0);
});

test("hide and show the list; dismiss removes the card", async ({ page }) => {
  await page.goto(url);
  const t = page.getByRole("button", { name: "Hide checklist" });
  await expect(t).toHaveAttribute("aria-expanded", "true");
  await t.click();
  await expect(page.getByRole("checkbox")).toHaveCount(0);
  await page.getByRole("button", { name: "Show checklist" }).click();
  await expect(page.getByRole("checkbox")).toHaveCount(5);
  await page.getByRole("button", { name: "Dismiss checklist" }).click();
  await expect(page.getByRole("heading", { name: "Get started" })).toHaveCount(0);
});

test("keyboard: Space toggles a step", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const box = page.getByLabel("Connect your data");
  await box.focus();
  await page.keyboard.press("Space");
  await expect(box).toBeChecked();
});

test("reduced motion: card does not rise", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Get started" }).locator("xpath=ancestor::section[1]")).toHaveCSS("transform", "none");
});

test("mobile viewport: no horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
