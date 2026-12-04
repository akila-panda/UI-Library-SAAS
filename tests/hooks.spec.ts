import { expect, test } from "@playwright/test";

const url = "/test-hooks";
const frames = async (page: import("@playwright/test").Page) =>
  Number(await page.getByTestId("frames").textContent());

test("useActive: loop runs in view and stops when scrolled away", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByTestId("active")).toHaveText("true");
  await expect.poll(() => frames(page)).toBeGreaterThan(5);

  await page.getByTestId("bottom").scrollIntoViewIfNeeded();
  await expect(page.getByTestId("active")).toHaveText("false");
  const stopped = await frames(page);
  await page.waitForTimeout(300);
  expect(await frames(page)).toBe(stopped);

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.getByTestId("active")).toHaveText("true");
  await expect.poll(() => frames(page)).toBeGreaterThan(stopped);
});

test("useActive: loop stops when the tab is hidden", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByTestId("active")).toHaveText("true");
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByTestId("visible")).toHaveText("false");
  await expect(page.getByTestId("active")).toHaveText("false");
  const stopped = await frames(page);
  await page.waitForTimeout(300);
  expect(await frames(page)).toBe(stopped);
});

test("useDirection reads the closest [dir]", async ({ page }) => {
  await page.goto(url);
  await expect(page.getByTestId("dir")).toHaveText("rtl");
});

test("useResizeObserver reports the element width", async ({ page }) => {
  await page.goto(url);
  // w-64 = 16rem = 256px, minus 2 × 16px padding (content box)
  await expect(page.getByTestId("width")).toHaveText("222");
});

test("useSeededRandom is identical across loads and stays in [0, 1)", async ({ page }) => {
  await page.goto(url);
  const first = await page.getByTestId("seeded").textContent();
  await page.reload();
  expect(await page.getByTestId("seeded").textContent()).toBe(first);
  for (const v of first!.split(",")) {
    expect(Number(v)).toBeGreaterThanOrEqual(0);
    expect(Number(v)).toBeLessThan(1);
  }
  expect(new Set(first!.split(",")).size).toBe(4);
});

test("no hydration warnings", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(url);
  await expect(page.getByTestId("seeded")).toBeVisible();
  expect(errors.filter((e) => /hydrat/i.test(e))).toEqual([]);
});

test("useFinePointer and usePrefersReducedMotion", async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.getByTestId("reduced")).toHaveText("true");
  await expect(page.getByTestId("fine")).toHaveText(info.project.name === "mobile-safari" ? "false" : "true");
});
