import { expect, test } from "@playwright/test";

const url = "/docs/components/file-upload";
const pdf = { name: "report.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") };

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: /Drop files here/ })).toBeVisible();
  expect((await request.get("/r/file-upload.json")).ok()).toBeTruthy();
});

test("valid file shows a progress bar, then completes", async ({ page }) => {
  await page.goto(url);
  await page.locator('input[type="file"]').first().setInputFiles(pdf);
  const bar = page.getByRole("progressbar", { name: "Uploading report.pdf" });
  await expect(bar).toBeVisible();
  await expect(bar).toHaveAttribute("aria-valuenow", "100", { timeout: 5000 });
  await expect(page.getByRole("status").first()).toContainText("report.pdf uploaded");
});

test("oversized file is rejected with an announced error", async ({ page }) => {
  await page.goto(url);
  await page.locator('input[type="file"]').first().setInputFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(6 * 1024 * 1024) });
  await expect(page.getByRole("alert").first()).toContainText("larger than 5.0 MB");
  await expect(page.getByRole("progressbar")).toHaveCount(0);
});

test("keyboard: dropzone opens the file chooser", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no keyboard on touch");
  await page.goto(url);
  const zone = page.getByRole("button", { name: /Drop files here/ });
  await zone.focus();
  const chooser = page.waitForEvent("filechooser");
  await page.keyboard.press("Enter");
  expect(await chooser).toBeTruthy();
});

test("reduced motion: new rows do not travel", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await page.locator('input[type="file"]').first().setInputFiles(pdf);
  await expect(page.getByRole("list", { name: "Files" }).getByRole("listitem").first()).toHaveCSS("transform", "none");
});

test("mobile viewport: controls fit the screen", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const box = (await page.getByRole("button", { name: /Drop files here/ }).boundingBox())!;
  expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
});
