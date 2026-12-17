import { describe } from "vitest";
import { test, expect } from "#components/usa-step-indicator/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { inBothLayouts } from "#components/usa-step-indicator/steps.mjs";

/**
 * Scenario: run axe WCAG 2.0, 2.1 and 2.2 A and AA rules on the page at
 * 1280px, where labels and counters show, then again at 320px, where only
 * the segment bars and the heading show.
 * Expected: no violations in either layout.
 * Source: https://github.com/dequelabs/axe-core/blob/develop/doc/rule-descriptions.md
 */
async function expectNoAxeViolationsInBothLayouts(page) {
  await inBothLayouts(page, () => expectNoAxeViolations(page));
}

for (const variant of [
  "default",
  "center-counters-sm",
  "center-counters",
  "center-no-labels",
  "center",
  "counters-sm",
  "counters",
  "no-labels",
  "short",
]) {
  describe(`${variant} variant`, () => {
    test("[SI-A01] Axe reports no violations at 1280px and 320px", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(variant);
      await expectNoAxeViolationsInBothLayouts(page);
    });
  });
}

describe("consumer multi-step form example", () => {
  /**
   * Scenario: the default story above a Continue button and the page's own
   * status region; press Continue once.
   * Expected: no violations at 1280px and 320px before or after the
   * indicator moves to the fourth step.
   */
  test("[SI-A01] Axe reports no violations before and after Continue", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("multi-step-form");
    await expectNoAxeViolationsInBothLayouts(page);
    await page.setViewportSize(desktopContext.viewport);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect
      .poll(() => page.locator("#step-status").innerText())
      .toBe("Step 4 of 5: Signature");
    await expectNoAxeViolationsInBothLayouts(page);
  });
});
