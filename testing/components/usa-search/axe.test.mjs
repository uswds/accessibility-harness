import { describe } from "vitest";
import { test } from "#components/usa-search/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { narrowViewport } from "#support/layout.mjs";

for (const variant of [
  "default",
  "big",
  "small",
  "lang-es",
  "big-lang-es",
  "small-lang-es",
]) {
  describe(`${variant} variant`, () => {
    test("[SR-A01] Axe reports no violations", async ({ page, openSearch }) => {
      await openSearch(variant);
      await expectNoAxeViolations(page);
    });

    test("[SR-A01-narrow] Axe reports no violations at 320px", async ({
      page,
      openSearch,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openSearch(variant);
      await expectNoAxeViolations(page);
    });
  });
}
