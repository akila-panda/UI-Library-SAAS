import { expect, test } from "@playwright/test";

const url = "/docs/components/magnetic-button";

test("renders and registry item is served", async ({ page, request }) => {
  await page.goto(url);
  await expect(page.getByRole("button", { name: "Get started" })).toBeVisible();
  expect((await request.get("/r/magnetic-button.json")).ok()).toBeTruthy();
});

test("reduced motion: button does not move", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-safari", "no hover on touch");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  const box = (await btn.boundingBox())!;
  await page.mouse.move(box.x + box.width + 20, box.y + box.height / 2);
  await page.waitForTimeout(600);
  expect(await btn.boundingBox()).toEqual(box);
});

test("touch: button does not move", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-safari");
  await page.goto(url);
  const btn = page.getByRole("button", { name: "Get started" });
  const before = await btn.boundingBox();
  await btn.tap();
  expect(await btn.boundingBox()).toEqual(before);
});
