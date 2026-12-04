import type { Locator } from "@playwright/test";

/**
 * Resolves once React has hydrated the element. Clicks and pointer moves sent before
 * that are lost, because the handlers and effects are not attached yet.
 */
export async function hydrated(locator: Locator) {
  await locator.evaluate(
    (el) =>
      new Promise<void>((resolve) => {
        const check = () => (Object.keys(el).some((k) => k.startsWith("__reactProps$")) ? resolve() : requestAnimationFrame(check));
        check();
      }),
  );
}
