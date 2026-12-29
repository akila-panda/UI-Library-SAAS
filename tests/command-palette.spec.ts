import { expect, test } from "@playwright/test";

const url = "/docs/components/command-palette";
const dialog = "[data-slot=command-palette]";

test("opens with Ctrl/Cmd+K, focuses the input and shows grouped commands; registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  await expect(page.locator(dialog).first()).toHaveJSProperty("open", true);
  await expect(page.getByRole("combobox")).toBeFocused();
  await expect(page.getByRole("group")).toHaveCount(3);
  expect((await request.get("/r/command-palette.json")).ok()).toBeTruthy();
});

test("typing ranks matches and announces the count", async ({ page }) => {
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("gst");
  await expect(page.getByRole("option").first()).toContainText("Go to settings");
  await expect(page.getByRole("status").filter({ hasText: "result" })).toHaveText("1 result");
});

test("arrow keys move the active option, skipping disabled ones; Enter runs it and focus returns", async ({ page }) => {
  await page.goto(url);
  const trigger = page.locator("[data-slot=command-trigger]");
  await trigger.click();
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("option", { selected: true })).toContainText("Toggle dark mode");
  await page.keyboard.type("billing");
  await page.keyboard.press("Enter");
  await expect(page.locator("p:has(strong)")).toContainText("Go to billing");
  await expect(trigger).toBeFocused();
});

test("aria-activedescendant points at the selected option", async ({ page }) => {
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  const id = await page.getByRole("combobox").getAttribute("aria-activedescendant");
  await expect(page.locator(`[id="${id}"]`)).toHaveAttribute("aria-selected", "true");
});

test("Escape and a backdrop click close the palette", async ({ page }) => {
  await page.goto(url);
  const trigger = page.locator("[data-slot=command-trigger]");
  await trigger.click();
  await page.keyboard.press("Escape");
  await expect(page.locator(dialog).first()).toHaveJSProperty("open", false);
  await expect(trigger).toBeFocused();
  await trigger.click();
  await page.mouse.click(4, 4);
  await expect(page.locator(dialog).first()).toHaveJSProperty("open", false);
});

test("no matches shows an empty message", async ({ page }) => {
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  await page.keyboard.type("zzzzqq");
  await expect(page.getByRole("listbox")).toContainText("No results");
});

test("page scroll is locked while open and restored after", async ({ page }) => {
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => document.documentElement.style.overflow)).toBe("");
});

test("reduced motion: the panel does not translate", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.keyboard.press("ControlOrMeta+k");
  const t = await page.locator(dialog).first().evaluate((el) => getComputedStyle(el).translate);
  expect(t === "none" || t.startsWith("0px")).toBe(true);
});

test("mobile viewport: panel fits the screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  await page.locator("[data-slot=command-trigger]").click();
  const box = await page.locator(dialog).first().boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
