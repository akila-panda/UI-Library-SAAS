import { expect, test, type Locator, type Page } from "@playwright/test";
import { hydrated } from "./helpers";

const url = "/docs/components/floating-navbar";

const main = (page: Page) => page.getByRole("navigation", { name: "Main" });
const dock = (page: Page) => page.getByRole("navigation", { name: "Dock" });
const isDesktop = (page: Page) => (page.viewportSize()?.width ?? 0) >= 768;
const scrollTo = (page: Page, id: string) =>
  page.evaluate((i) => document.getElementById(i)?.scrollIntoView({ block: "start", behavior: "instant" }), id);
const attr = (nav: Locator, name: string) => nav.getAttribute(name);
const backdrop = (nav: Locator) =>
  nav.evaluate((n) => {
    const cs = getComputedStyle(n) as CSSStyleDeclaration & { webkitBackdropFilter?: string };
    return cs.backdropFilter || cs.webkitBackdropFilter || "none";
  });

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(main(page)).toBeVisible();
  expect((await request.get("/r/floating-navbar.json")).ok()).toBeTruthy();
});

test("reduced motion: navbar does not move on scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const nav = main(page);
  const before = await nav.boundingBox();
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(500);
  expect(await nav.boundingBox()).toEqual(before);
});

test("mobile: menu opens, Esc closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  await page.getByRole("button", { name: "Open menu" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("compact mode follows one sentinel", async ({ page }) => {
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  expect(await page.locator("[data-ui-nb-sentinel]").count()).toBeGreaterThan(0);
  await expect(nav).toHaveAttribute("data-compact", "false");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(nav).toHaveAttribute("data-compact", "true");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(nav).toHaveAttribute("data-compact", "false");
});

test("hide on scroll waits for 100px, shows on scroll up, stays while focus is inside", async ({ page }) => {
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  await page.evaluate(() => window.scrollTo(0, 60));
  await page.waitForTimeout(150);
  await expect(nav).toHaveAttribute("data-hidden", "false");
  await page.evaluate(() => window.scrollTo(0, 400));
  await expect(nav).toHaveAttribute("data-hidden", "true");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(nav).toHaveAttribute("data-hidden", "false");
  if (isDesktop(page)) {
    await nav.getByRole("link").first().focus();
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(200);
    await expect(nav).toHaveAttribute("data-hidden", "false");
  }
});

test("glass: blur only in compact mode, solid surface otherwise", async ({ page }) => {
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  test.skip(!(await page.evaluate(() => CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)"))));
  expect(await backdrop(nav)).toBe("none");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(nav).toHaveAttribute("data-blur", "on");
  expect(await backdrop(nav)).not.toBe("none");
});

test("scroll-spy moves aria-current and the pill, and pulses the ring once", async ({ page }) => {
  test.skip(!isDesktop(page), "pill links are hidden below md");
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  await scrollTo(page, "nb-features");
  await expect(nav.getByRole("link", { name: "Features" })).toHaveAttribute("aria-current", "page");
  await scrollTo(page, "nb-pricing");
  const pricing = nav.getByRole("link", { name: "Pricing" });
  await expect(pricing).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "Features" })).not.toHaveAttribute("aria-current", "page");
  await expect(pricing.locator("[data-ui-nb-pill]")).toHaveCount(1);
  await expect(pricing.locator("[data-ui-nb-pulse]")).toHaveCount(1);
});

test("pill follows hover and returns to the active item", async ({ page }) => {
  test.skip(!isDesktop(page), "pill links are hidden below md");
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  await scrollTo(page, "nb-features");
  const features = nav.getByRole("link", { name: "Features" });
  const docs = nav.getByRole("link", { name: "Docs" });
  await expect(features.locator("[data-ui-nb-pill]")).toHaveCount(1);
  await docs.hover();
  await expect(docs.locator("[data-ui-nb-pill]")).toHaveCount(1);
  await page.mouse.move(5, 500);
  await expect(features.locator("[data-ui-nb-pill]")).toHaveCount(1);
});

test("anchors land below the bar (--navbar-offset)", async ({ page }) => {
  test.skip(!isDesktop(page), "pill links are hidden below md");
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--navbar-offset"))).not.toBe("");
  await nav.getByRole("link", { name: "Docs" }).click();
  const section = page.locator("#nb-docs");
  await expect
    .poll(async () => {
      const [s, n] = await Promise.all([section.boundingBox(), nav.boundingBox()]);
      return s && n ? s.y >= n.y + n.height - 2 && s.y < 400 : false;
    })
    .toBe(true);
});

test("dock: magnifies on fine pointers, static with labels on keyboard focus", async ({ page }) => {
  test.skip(!isDesktop(page), "dock magnification needs a fine pointer");
  await page.goto(url);
  const bar = dock(page);
  await hydrated(bar);
  const icon = bar.getByRole("link", { name: "Pricing" }).locator("[data-ui-nb-dock-icon]");
  expect(await icon.evaluate((n) => getComputedStyle(n).transform)).toBe("none");
  await bar.getByRole("link", { name: "Pricing" }).hover();
  await expect.poll(() => icon.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).a)).toBeGreaterThan(1.2);
  await page.mouse.move(5, 300);
  await expect.poll(() => icon.evaluate((n) => new DOMMatrix(getComputedStyle(n).transform).a)).toBeLessThan(1.05);
  await page.keyboard.press("Tab");
  await bar.getByRole("link", { name: "Features" }).focus();
  await expect(bar.getByRole("link", { name: "Features" }).locator("[data-ui-nb-label]")).toHaveCSS("opacity", "1");
});

test("dock: touch gets a static bar", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });
  const page = await context.newPage();
  await page.goto(url);
  const bar = dock(page);
  await hydrated(bar);
  await bar.getByRole("link", { name: "Pricing" }).tap();
  const icon = bar.getByRole("link", { name: "Pricing" }).locator("[data-ui-nb-dock-icon]");
  expect(await icon.evaluate((n) => getComputedStyle(n).transform)).toBe("none");
  await context.close();
});

test("more than maxInline collapses extras into a More popover", async ({ page }) => {
  await page.goto(url);
  const bar = dock(page);
  await hydrated(bar);
  await expect(bar.getByRole("link")).toHaveCount(4);
  await bar.getByRole("button", { name: "More" }).click();
  const menu = page.locator("[data-radix-popper-content-wrapper]");
  await expect(menu.getByRole("link", { name: "Blog" })).toBeVisible();
  await expect(menu.getByRole("link", { name: "Support" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
});

test("mobile sheet: above the bar, page inert, focus trapped, closes on hash change", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 780 });
  await page.goto(url);
  await hydrated(main(page));
  await page.getByRole("button", { name: "Open menu" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await page.locator("body > [inert]").count()).toBeGreaterThan(0);
  const [sheetZ, barZ] = await Promise.all([
    dialog.evaluate((n) => Number(getComputedStyle(n).zIndex)),
    main(page).evaluate((n) => Number(getComputedStyle(n.parentElement!.parentElement!).zIndex)),
  ]);
  expect(sheetZ).toBeGreaterThan(barZ);
  for (let i = 0; i < 9; i++) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((n) => n.contains(document.activeElement))).toBe(true);
  await page.evaluate(() => {
    window.location.hash = "#nb-pricing";
  });
  await expect(dialog).toHaveCount(0);
  await expect(page.locator("body > [inert]")).toHaveCount(0);
});

test("reduced motion: no pulse, no compact shrink, pill jumps", async ({ page }) => {
  test.skip(!isDesktop(page), "pill links are hidden below md");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const nav = main(page);
  await hydrated(nav);
  await scrollTo(page, "nb-features");
  await scrollTo(page, "nb-pricing");
  await expect(nav.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
  await expect(page.locator("[data-ui-nb-pulse]")).toHaveCount(0);
  expect(await nav.evaluate((n) => new DOMMatrix(getComputedStyle(n.parentElement!).transform).a)).toBe(1);
});

test("RTL: dock mirrors", async ({ page }) => {
  await page.goto(url);
  const bar = dock(page);
  await hydrated(bar);
  await page.evaluate(() => document.documentElement.setAttribute("dir", "rtl"));
  const [a, b] = await Promise.all([
    bar.getByRole("link", { name: "Features" }).boundingBox(),
    bar.getByRole("link", { name: "Pricing" }).boundingBox(),
  ]);
  expect(a && b && a.x > b.x).toBe(true);
});
