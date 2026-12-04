import { expect, test, type Locator, type Page } from "@playwright/test";

const url = "/docs/components/marquee";

const strip = (page: Page, id: string, lane = 0): Locator =>
  page.getByTestId(id).locator(`[data-ui-mq-strip][data-lane="${lane}"]`);
const rate = (el: Locator) => el.evaluate((n) => n.getAnimations()[0]?.playbackRate ?? -1);
const frames = (el: Locator) =>
  el.evaluate((n) => (n.getAnimations()[0]?.effect as KeyframeEffect).getKeyframes().map((k) => String(k.transform)));

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByText("Northwind").first()).toBeVisible();
  expect((await request.get("/r/marquee.json")).ok()).toBeTruthy();
});

test("reduced motion: static wrapped row, no duplicates, no strips", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("[inert]")).toHaveCount(0);
  await expect(page.locator(".ui-mq-track")).toHaveCount(0);
  await expect(page.locator("[data-ui-mq-strip]")).toHaveCount(0);
  await expect(page.getByTestId("mq-default")).toHaveCSS("flex-wrap", "wrap");
});

test("mobile viewport: no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(url);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("measures the content and repeats enough copies to cover twice the box", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("mq-default");
  await root.scrollIntoViewIfNeeded();
  await expect.poll(() => root.locator(".ui-mq-track").count()).toBeGreaterThan(2);
  const { box, covered } = await root.evaluate((el) => {
    const tracks = [...el.querySelectorAll<HTMLElement>(".ui-mq-track")];
    const total = tracks.reduce((sum, t) => sum + t.getBoundingClientRect().width, 0);
    return { box: el.getBoundingClientRect().width, covered: total };
  });
  expect(covered).toBeGreaterThanOrEqual(box * 2);
});

test("copies are aria-hidden and inert; the first copy is not", async ({ page }) => {
  await page.goto(url);
  const tracks = page.getByTestId("mq-default").locator(".ui-mq-track");
  await expect(tracks.first()).not.toHaveAttribute("inert", /.*/);
  await expect(tracks.first()).not.toHaveAttribute("aria-hidden", /.*/);
  await expect(tracks.nth(1)).toHaveAttribute("aria-hidden", "true");
  await expect(tracks.nth(1)).toHaveAttribute("inert", /.*/);
});

test("rows alternate direction and share one animation each", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("mq-rows");
  await root.scrollIntoViewIfNeeded();
  await expect(root.locator("[data-ui-mq-strip]")).toHaveCount(2);
  const a = await frames(strip(page, "mq-rows", 0));
  const b = await frames(strip(page, "mq-rows", 1));
  expect(a[0]).toBe("translateX(0px)");
  expect(b[0]).toMatch(/^translateX\(-/);
});

test("vertical marquee animates on Y", async ({ page }) => {
  await page.goto(url);
  await page.getByTestId("mq-vertical").scrollIntoViewIfNeeded();
  await expect.poll(async () => (await frames(strip(page, "mq-vertical")))[0]).toMatch(/^translateY/);
});

test("RTL flips the travel direction", async ({ page }) => {
  await page.goto(url);
  await page.getByTestId("mq-default").scrollIntoViewIfNeeded();
  await expect.poll(async () => (await frames(strip(page, "mq-default")))[0]).toBe("translateX(0px)");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await expect.poll(async () => (await frames(strip(page, "mq-default")))[0]).toMatch(/^translateX\(-/);
});

test("pause button stops the strip and widens the edges", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("mq-default");
  await root.scrollIntoViewIfNeeded();
  const button = root.getByRole("button", { name: "Pause" });
  await expect(button).toBeVisible();
  await expect.poll(() => rate(strip(page, "mq-default"))).toBeCloseTo(1, 1);
  await expect(root.locator('[data-edge="start"]')).toHaveCSS("opacity", "0");
  await button.click();
  await expect(root.getByRole("button", { name: "Play" })).toHaveAttribute("aria-pressed", "true");
  await expect(root).toHaveAttribute("data-resting", "true");
  await expect.poll(() => rate(strip(page, "mq-default"))).toBe(0);
  await expect(root.locator('[data-edge="start"]')).toHaveCSS("opacity", "1");
});

test("durationOnHover eases to a slower pace instead of stopping", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("mq-rows");
  await root.scrollIntoViewIfNeeded();
  await expect.poll(() => rate(strip(page, "mq-rows"))).toBeGreaterThan(0.9);
  await root.hover();
  await expect.poll(() => rate(strip(page, "mq-rows"))).toBeCloseTo(50 / 140, 1);
  await page.mouse.move(0, 0);
  await expect.poll(() => rate(strip(page, "mq-rows"))).toBeGreaterThan(0.9);
});

test("draggable: dragging pauses autoplay and does not trigger a click on a link", async ({ page }) => {
  await page.goto(url);
  const root = page.getByTestId("mq-drag");
  await root.scrollIntoViewIfNeeded();
  const link = root.getByRole("link", { name: "Northwind" }).first();
  const box = (await link.boundingBox())!;
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y, { steps: 6 });
  await expect(root).toHaveAttribute("data-dragging", "true");
  await page.mouse.move(x + 140, y, { steps: 6 });
  await page.mouse.up();
  await expect(root).toHaveAttribute("data-dragging", "false");
  expect(page.url()).not.toContain("#");
  await expect.poll(() => rate(strip(page, "mq-drag"))).toBe(0);
  // Autoplay returns after the idle time.
  await expect.poll(() => rate(strip(page, "mq-drag")), { timeout: 5000 }).toBeGreaterThan(0.5);
});
