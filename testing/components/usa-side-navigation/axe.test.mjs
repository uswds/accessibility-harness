import { describe } from "vitest";
import { test } from "#components/usa-side-navigation/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { narrowViewport } from "#support/layout.mjs";

/**
 * Scenario: run axe WCAG 2.0, 2.1 and 2.2 A and AA rules on the page at
 * 1280px, then again at 320px.
 * Expected: no violations in either layout.
 * Source: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
 */
async function expectNoAxeViolationsInBothLayouts(page) {
  await expectNoAxeViolations(page);
  await page.setViewportSize(narrowViewport);
  await expectNoAxeViolations(page);
}

for (const variant of ["default", "one-level", "two-levels", "three-levels"]) {
  describe(`${variant} variant`, () => {
    test("[SN-A01] Axe reports no violations at 1280px and 320px", async ({
      page,
      openSideNavigation,
    }) => {
      await openSideNavigation(variant);
      await expectNoAxeViolationsInBothLayouts(page);
    });
  });
}
