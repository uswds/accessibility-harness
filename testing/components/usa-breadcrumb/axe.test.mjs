import { describe } from "vitest";
import { test } from "#components/usa-breadcrumb/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { narrowViewport } from "#support/layout.mjs";

/**
 * Scenario: run axe WCAG 2.0, 2.1 and 2.2 A and AA rules on the page at
 * 1280px, where the whole trail shows, then again at 320px, where only the
 * parent link shows.
 * Expected: no violations in either layout.
 * Source: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
 */
async function expectNoAxeViolationsInBothLayouts(page) {
  await expectNoAxeViolations(page);
  await page.setViewportSize(narrowViewport);
  await expectNoAxeViolations(page);
}

describe("default variant", () => {
  test("[BC-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("truncate variant", () => {
  test("[BC-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("metadata integration", () => {
  test("[BC-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});
