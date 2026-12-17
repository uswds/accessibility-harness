import { describe } from "vitest";
import { test } from "#components/usa-alert/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { submitForm } from "#components/usa-alert/alerts.mjs";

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
  "emergency",
  "error",
  "info",
  "no-header",
  "no-icon",
  "slim",
  "success",
  "warning",
  "test",
]) {
  describe(`${variant} variant`, () => {
    test("[AL-A01] Axe reports no violations at 1280px and 320px", async ({
      page,
      openAlert,
    }) => {
      await openAlert(variant);
      await expectNoAxeViolationsInBothLayouts(page);
    });
  });
}

describe("consumer form example", () => {
  /**
   * Scenario: submit the form empty, run axe at both widths, then fill in the
   * field, submit again and run axe again.
   * Expected: no violations with the error alert shown or with the success
   * alert shown.
   */
  test("[AL-A01] Axe reports no violations with the error alert and with the success alert", async ({
    page,
    openAlert,
  }) => {
    await openAlert("form");
    await submitForm(page);
    await expectNoAxeViolationsInBothLayouts(page);
    await page.setViewportSize(desktopContext.viewport);
    await submitForm(page, "Ada Lovelace");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});
