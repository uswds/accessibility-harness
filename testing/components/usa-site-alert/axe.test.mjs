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

describe("default variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("info variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("emergency variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("emergency-list variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});

describe("emergency-slim variant", () => {
  test("[SA-A01] Axe reports no violations at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});
