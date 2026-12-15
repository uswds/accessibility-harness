import { describe } from "vitest";
import { test } from "#components/usa-step-indicator/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectIndicatorFits,
  lengthenHeading,
} from "#components/usa-step-indicator/fit.mjs";
import { inBothLayouts } from "#components/usa-step-indicator/steps.mjs";

/**
 * Scenario: at 320px, where the step labels and counters are hidden, measure
 * the segments and the heading's parts.
 * Expected: every segment and the heading's step number, step total and step
 * label lie inside the viewport, painted, unclipped and clear of each other,
 * without horizontal scrolling.
 */
async function expectFitsAtNarrowWidth(page, variant) {
  await page.setViewportSize(narrowViewport);
  await expectIndicatorFits(page, variant);
}

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page, then measure at 1280px, where the step labels
 * and counters show, and again at 320px.
 * Expected: the segments and heading still fit, each shown step label stays
 * painted, unclipped, clear of the other labels and inside its own segment,
 * and each shown counter stays within its segment's sides, clear of the next
 * counter and its label.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  await inBothLayouts(page, () => expectIndicatorFits(page, variant));
}

describe("default variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await expectFitsAtNarrowWidth(page, "default");
  });

  test("[SI-R01] A heading with a long step label wraps inside 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await lengthenHeading(page);
    await expectFitsAtNarrowWidth(page, "default");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("default");
    await expectTextSpacingFits(page, "default");
  });
});

for (const shownVariant of [
  "center-counters-sm",
  "center-counters",
  "center",
  "counters-sm",
  "counters",
  "short",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-R01] The segments and heading fit at 320px", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectFitsAtNarrowWidth(page, shownVariant);
    });

    test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectTextSpacingFits(page, shownVariant);
    });
  });
}

for (const shownVariant of ["center-no-labels", "no-labels"]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-R01] The segments and heading fit at 320px", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectFitsAtNarrowWidth(page, shownVariant);
    });

    test("[SI-R02] Text spacing keeps the heading readable", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectTextSpacingFits(page, shownVariant);
    });
  });
}
