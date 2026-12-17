import { describe } from "vitest";
import { test } from "#components/usa-pagination/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { narrowViewport } from "#support/layout.mjs";

/**
 * Scenario: run axe WCAG 2.0, 2.1 and 2.2 A and AA rules on the page at
 * 1280px, then again at 320px, where the arrows are hidden.
 * Expected: no violations in either layout.
 * Source: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
 */
async function expectNoAxeViolationsInBothLayouts(page) {
  await expectNoAxeViolations(page);
  await page.setViewportSize(narrowViewport);
  await expectNoAxeViolations(page);
}

for (const variant of [
  "default",
  "unbounded",
  "buttons",
  "spanish",
  "spanish-unbounded",
  "test",
  "test-elements",
]) {
  describe(`${variant} variant`, () => {
    test("[PG-A01] Axe reports no violations at 1280px and 320px", async ({
      page,
      openPagination,
    }) => {
      await openPagination(variant);
      await expectNoAxeViolationsInBothLayouts(page);
    });
  });
}

describe("consumer status example", () => {
  test("[PG-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("status");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("consumer spanish wrapper example", () => {
  test("[PG-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-wrapper");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});
