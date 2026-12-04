import { expect, test, type Page } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/timeline";

const block = (page: Page, id: string) => page.getByTestId(id);
const toBlock = (page: Page, id: string) => block(page, id).scrollIntoViewIfNeeded();

test("renders as an ordered list and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("list").first().getByRole("listitem").first()).toBeVisible();
  expect((await request.get("/r/timeline.json")).ok()).toBeTruthy();
});

test("reduced motion: progress line is fully drawn", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const fill = page.locator("ol").first().locator("xpath=preceding-sibling::div[1]/div");
  await expect(fill).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 0\)|none/);
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  expect(overflow).toBe(false);
});

test("progress line uses a CSS scroll timeline where supported, JS fallback otherwise", async ({ page }) => {
  await page.goto(url);
  const line = block(page, "tl-default").locator("[data-ui-tl-line]");
  await hydrated(line);
  const supported = await page.evaluate(() => CSS.supports("animation-timeline: view()"));
  await expect(line).toHaveAttribute("data-ui-tl-line", supported ? "css" : "js");
  if (supported) {
    const fill = line.locator("div").first();
    expect(await fill.evaluate((n) => n.getAnimations().some((a) => (a.timeline as unknown) && a.timeline?.constructor.name !== "DocumentTimeline"))).toBe(true);
  }
});

test("progress line grows as you scroll", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-default");
  const fill = root.locator("[data-ui-tl-line] > div").first();
  await hydrated(root);
  const scale = () => fill.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).d);
  await root.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -400));
  const before = await scale();
  await page.evaluate(() => window.scrollBy(0, 600));
  await expect.poll(scale).toBeGreaterThan(before);
});

test("active item: aria-current=step on one item, others muted", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-default");
  await hydrated(root);
  await toBlock(page, "tl-default");
  const items = root.locator("li[data-ui-tl-item]");
  const last = items.last();
  await last.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(last).toHaveAttribute("aria-current", "step");
  await expect(root.locator('li[aria-current="step"]')).toHaveCount(1);
  await expect(items.first().locator("h3")).toHaveCSS("color", await root.locator("p").first().evaluate((n) => getComputedStyle(n).color));
});

test("dot fills only when the line has reached it", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-default");
  await hydrated(root);
  const first = root.locator("[data-ui-tl-node] [data-reached]").first();
  const lastNode = root.locator("[data-ui-tl-node] [data-reached]").last();
  await root.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.95));
  await expect(lastNode).toHaveAttribute("data-reached", "false");
  await root.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * 0.3));
  await expect(first).toHaveAttribute("data-reached", "true");
  await expect(lastNode).toHaveAttribute("data-reached", "true");
});

test("entrance runs once: items do not re-trigger", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-default");
  await hydrated(root);
  const item = root.locator("li[data-ui-tl-item]").first();
  await item.scrollIntoViewIfNeeded();
  await expect(item).toHaveCSS("opacity", "1");
  await page.evaluate(() => window.scrollTo(0, 0));
  await toBlock(page, "tl-steps");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await expect(item).toHaveCSS("opacity", "1");
});

test("changelog: sticky date column, version badge, tag chips", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) < 768, "sticky column is desktop only");
  await page.goto(url);
  const root = block(page, "tl-changelog");
  await hydrated(root);
  await toBlock(page, "tl-changelog");
  const col = root.locator("li[data-ui-tl-item]").first().locator("div").first();
  await expect(col).toHaveCSS("position", "sticky");
  await expect(root.getByText("v2.4")).toBeVisible();
  await expect(root.getByRole("list", { name: "Tags" }).first().getByRole("listitem").first()).toHaveText("Added");
});

test("steps: numbered nodes", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-steps");
  await hydrated(root);
  await expect(root.locator("[data-ui-tl-node]")).toHaveCount(3);
  await expect(root.locator("[data-ui-tl-node]").nth(2)).toContainText("3");
});

test("media slot reserves its space and loads lazily", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-changelog");
  await hydrated(root);
  const img = root.locator("img").first();
  await expect(img).toHaveAttribute("loading", "lazy");
  const box = await img.locator("xpath=..").boundingBox();
  expect(box && Math.abs(box.width / box.height - 16 / 9) < 0.02).toBe(true);
  await img.scrollIntoViewIfNeeded();
  await expect(img).toHaveAttribute("data-loaded", "true");
  const after = await img.locator("xpath=..").boundingBox();
  expect(after?.height).toBeCloseTo(box!.height, 0);
});

test("links inside an item show a focus ring", async ({ page }) => {
  await page.goto(url);
  const link = block(page, "tl-changelog").getByRole("link", { name: "notes" });
  await link.scrollIntoViewIfNeeded();
  await page.keyboard.press("Tab");
  await link.focus();
  await expect(link).toHaveCSS("outline-style", "solid");
});

test("reduced motion: every item visible, all nodes filled, no pulse", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const root = block(page, "tl-default");
  await hydrated(root);
  await expect(root.locator("li[data-ui-tl-item]").last()).toHaveCSS("opacity", "1");
  const flags = await root.locator("[data-reached]").evaluateAll((els) => els.map((e) => e.getAttribute("data-reached")));
  expect(flags.every((f) => f === "true")).toBe(true);
  expect(await root.locator("[data-ui-tl-node] > span").first().evaluate((n) => getComputedStyle(n).transform)).toBe("none");
});

test("RTL: line moves to the right edge", async ({ page }) => {
  await page.goto(url);
  const root = block(page, "tl-default");
  await hydrated(root);
  const line = root.locator("[data-ui-tl-line]");
  const before = await line.boundingBox();
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const after = await line.boundingBox();
  expect(before && after && after.x > before.x).toBe(true);
});
