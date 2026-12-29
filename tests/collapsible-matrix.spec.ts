import { expect, test } from "@playwright/test";

const url = "/docs/components/collapsible-matrix";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("heading", { name: "Compare plans" })).toBeVisible();
  await expect(page.getByRole("table")).toBeVisible();
  expect((await request.get("/r/collapsible-matrix.json")).ok()).toBeTruthy();
});

test("first group is open, others closed; toggling works", async ({ page }) => {
  await page.goto(url);
  const core = page.getByRole("button", { name: /^Core/ });
  const collab = page.getByRole("button", { name: /^Collaboration/ });
  await expect(core).toHaveAttribute("aria-expanded", "true");
  await expect(collab).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("row", { name: /^Guest access/ })).toHaveCount(0);
  await collab.click();
  await expect(page.getByRole("row", { name: /^Guest access/ })).toBeVisible();
  await core.click();
  await expect(page.getByRole("row", { name: /^Projects/ })).toHaveCount(0);
});

test("expand all and collapse all", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: "Expand all" }).click();
  await expect(page.getByRole("status")).toHaveText("4 of 4 groups expanded");
  await expect(page.getByRole("row", { name: /^Dedicated manager/ })).toBeVisible();
  await page.getByRole("button", { name: "Collapse all" }).click();
  await expect(page.getByRole("status")).toHaveText("0 of 4 groups expanded");
});

test("keyboard: Enter and Space toggle a group", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const collab = page.getByRole("button", { name: /^Collaboration/ });
  await collab.focus();
  await page.keyboard.press("Enter");
  await expect(collab).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Space");
  await expect(collab).toHaveAttribute("aria-expanded", "false");
});

test("check and dash cells are readable by assistive tech", async ({ page }) => {
  await page.goto(url);
  await page.getByRole("button", { name: /^Security/ }).click();
  const row = page.getByRole("row", { name: /^Single sign-on/ });
  await expect(row.getByRole("cell").nth(0)).toContainText("Not included");
  await expect(row.getByRole("cell").nth(2)).toContainText("Included");
});

test("mobile viewport: no page-level horizontal overflow", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
