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

describe("center-counters-sm variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await expectFitsAtNarrowWidth(page, "center-counters-sm");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters-sm");
    await expectTextSpacingFits(page, "center-counters-sm");
  });
});

describe("center-counters variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await expectFitsAtNarrowWidth(page, "center-counters");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-counters");
    await expectTextSpacingFits(page, "center-counters");
  });
});

describe("center-no-labels variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await expectFitsAtNarrowWidth(page, "center-no-labels");
  });

  test("[SI-R02] Text spacing keeps the heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center-no-labels");
    await expectTextSpacingFits(page, "center-no-labels");
  });
});

describe("center variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await expectFitsAtNarrowWidth(page, "center");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("center");
    await expectTextSpacingFits(page, "center");
  });
});

describe("counters-sm variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await expectFitsAtNarrowWidth(page, "counters-sm");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters-sm");
    await expectTextSpacingFits(page, "counters-sm");
  });
});

describe("counters variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await expectFitsAtNarrowWidth(page, "counters");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("counters");
    await expectTextSpacingFits(page, "counters");
  });
});

describe("no-labels variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await expectFitsAtNarrowWidth(page, "no-labels");
  });

  test("[SI-R02] Text spacing keeps the heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("no-labels");
    await expectTextSpacingFits(page, "no-labels");
  });
});

describe("short variant", () => {
  test("[SI-R01] The segments and heading fit at 320px", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await expectFitsAtNarrowWidth(page, "short");
  });

  test("[SI-R02] Text spacing keeps the step labels and heading readable", async ({
    page,
    openStepIndicator,
  }) => {
    await openStepIndicator("short");
    await expectTextSpacingFits(page, "short");
  });
});
