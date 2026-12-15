import { describe } from "vitest";
import { test } from "#components/usa-site-alert/browser.mjs";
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

for (const variant of [
  "default",
  "info",
  "emergency",
  "emergency-list",
  "emergency-no-header",
  "emergency-no-icon",
  "emergency-slim",
]) {
  describe(`${variant} variant`, () => {
    test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(variant);
      await expectNoAxeViolationsInBothLayouts(page);
    });
  });
}
