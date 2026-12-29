import { expect, test } from "@playwright/test";

const url = "/docs/components/kanban-board";
const col = (page: import("@playwright/test").Page, name: string) => page.getByRole("region", { name });
const cardsIn = (page: import("@playwright/test").Page, name: string) => col(page, name).getByRole("article");

test("renders columns and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  for (const n of ["To do", "In progress", "In review", "Done"]) await expect(page.getByRole("heading", { name: new RegExp(`^${n}`) })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(8);
  expect((await request.get("/r/kanban-board.json")).ok()).toBeTruthy();
});

test("column menu moves a card and announces it", async ({ page }) => {
  await page.goto(url);
  await page.getByLabel("Move Audit keyboard navigation to column").selectOption({ label: "Done" });
  await expect(cardsIn(page, "Done")).toHaveCount(3);
  await expect(page.getByRole("status")).toContainText("Audit keyboard navigation moved to Done");
});

test("keyboard: pick up, move right, drop; Escape cancels", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const card = () => page.locator("[data-card-id='1']");
  await card().focus();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("Picked up Write the launch announcement");
  await page.keyboard.press("ArrowRight");
  await expect(cardsIn(page, "In progress")).toHaveCount(3);
  await expect(card()).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("Dropped Write the launch announcement in In progress");
  await card().focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await expect(cardsIn(page, "In progress")).toHaveCount(3);
  await expect(cardsIn(page, "In review")).toHaveCount(1);
});

test("drag and drop moves a card", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "drag is not the touch path");
  await page.goto(url);
  await page.locator("[data-card-id='3']").dragTo(col(page, "In review").getByRole("list").first());
  await expect(cardsIn(page, "In review")).toHaveCount(2);
});

test("over the limit is announced as text", async ({ page }) => {
  await page.goto(url);
  await page.getByLabel("Move Dark mode colour pass to column").selectOption({ label: "In progress" });
  await expect(page.getByRole("heading", { name: /In progress/ })).toContainText("Over the limit");
});

test("add card", async ({ page }) => {
  await page.goto(url);
  await col(page, "To do").getByRole("button", { name: "+ Add card" }).click();
  await page.getByLabel("Card title").fill("Plan the retro");
  await page.keyboard.press("Enter");
  await expect(cardsIn(page, "To do")).toHaveCount(4);
});

test("reduced motion: cards still move", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.getByLabel("Move Set up error tracking to column").selectOption({ label: "To do" });
  await expect(cardsIn(page, "To do")).toHaveCount(4);
});

test("mobile viewport: board scrolls inside, page does not", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
});
