import { test, expect } from "@playwright/test";

const url = "/preview/inbox";

test.describe("inbox", () => {
  test("opening a message marks it read and shows it", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("button", { name: /Lunch on Thursday/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Lunch on Thursday?" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Lunch on Thursday/ })).not.toContainText("Unread");
  });

  test("archive moves the message out and announces it", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("button", { name: /Photos from the offsite/ }).click();
    await page.getByRole("region", { name: "Message" }).getByRole("button", { name: "Archive" }).click();
    await expect(page.getByRole("status")).toHaveText("Message archived");
    await expect(page.getByRole("button", { name: /Photos from the offsite/ })).toHaveCount(0);
    await page.getByRole("navigation", { name: "Folders" }).getByRole("button", { name: "Archive" }).click();
    await expect(page.getByRole("button", { name: /Photos from the offsite/ })).toBeVisible();
  });

  test("star toggles with aria-pressed", async ({ page }) => {
    await page.goto(url);
    const list = page.getByRole("list", { name: "Messages" });
    const star = list.getByRole("button", { name: "Star", exact: true }).first();
    await star.click();
    await expect(list.getByRole("button", { name: "Remove star" }).first()).toHaveAttribute("aria-pressed", "true");
  });

  test("search filters the list", async ({ page }) => {
    await page.goto(url);
    await page.getByRole("searchbox", { name: "Search mail" }).fill("invoice");
    await expect(page.getByRole("list", { name: "Messages" }).getByRole("listitem")).toHaveCount(1);
    await page.getByRole("searchbox", { name: "Search mail" }).fill("zzz");
    await expect(page.getByText("No messages match your search")).toBeVisible();
  });

  test("arrow keys move between rows", async ({ page }) => {
    await page.goto(url);
    const rows = page.getByRole("list", { name: "Messages" }).locator("[data-row]");
    await rows.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(rows.nth(1)).toBeFocused();
  });

  test("mobile shows one pane and Back returns to the list", async ({ page, isMobile }) => {
    test.skip(!isMobile, "mobile only");
    await page.goto(url);
    await page.getByRole("button", { name: /Lunch on Thursday/ }).click();
    await expect(page.getByRole("list", { name: "Messages" })).toBeHidden();
    await page.getByRole("button", { name: "Back to list" }).click();
    await expect(page.getByRole("list", { name: "Messages" })).toBeVisible();
  });

  test("reduced motion still works", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(url);
    await page.getByRole("button", { name: /Lunch on Thursday/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Lunch on Thursday?" })).toBeVisible();
  });
});
