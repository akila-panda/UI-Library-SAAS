import { expect, test } from "@playwright/test";

const url = "/docs/components/integrations-directory";

test("search, filter, connect and clear", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("status").first()).toHaveText("12 integrations");
  await page.getByRole("button", { name: "Finance" }).click();
  await expect(page.getByRole("status").first()).toHaveText("2 integrations");
  await expect(page.getByRole("button", { name: "Finance" })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Connect Ledgerly" }).click();
  await expect(page.getByRole("button", { name: "Disconnect Ledgerly" })).toBeVisible();
  await page.getByLabel("Search integrations").fill("zzz");
  await expect(page.getByText("No integrations found")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByLabel("Search integrations")).toBeFocused();
  await expect(page.getByRole("status").first()).toHaveText("12 integrations");
  expect((await request.get("/r/integrations-directory.json")).ok()).toBeTruthy();
});

test("reduced motion: filtering shows cards without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByRole("button", { name: "Data" }).click();
  const card = page.getByRole("listitem").filter({ hasText: "Stackbase" }).first();
  await expect(card).toBeVisible();
  expect(await card.evaluate((el) => getComputedStyle(el).transform)).toBe("none");
});

test("mobile viewport: filters scroll inside, page does not", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
