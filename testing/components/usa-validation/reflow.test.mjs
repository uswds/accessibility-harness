import { describe } from "vitest";
import { test } from "#components/usa-validation/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectValidationFits } from "#components/usa-validation/fit.mjs";
import {
  code,
  comment,
  typeValue,
} from "#components/usa-validation/validation.mjs";

/**
 * Scenario: at 320px wide, measure the example before typing, then type the
 * value that meets every requirement, which marks each item, and measure it
 * again.
 * Expected: both times every part fits without horizontal scrolling.
 */
async function expectNarrowFits(page, openValidation, field) {
  await page.setViewportSize(narrowViewport);
  await openValidation(field.variant);
  await expectValidationFits(page, field);
  await typeValue(page, field, field.met);
  await expectValidationFits(page, field);
}

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page, measure the example, then type the value that
 * meets every requirement and measure it again.
 * Expected: both times every text stays painted, unclipped and apart, and the
 * button's value fits inside the button.
 */
async function expectSpacedFits(page, field) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectValidationFits(page, field);
  await typeValue(page, field, field.met);
  await expectValidationFits(page, field);
}

describe("default variant", () => {
  test("[VL-R01] The form fits at 320px before typing and with every requirement met", async ({
    page,
    openValidation,
  }) => {
    await expectNarrowFits(page, openValidation, code);
  });

  test("[VL-R02] Text spacing keeps every text and the button's value readable", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectSpacedFits(page, code);
  });
});

describe("textarea variant", () => {
  test("[VL-R01] The form fits at 320px before typing and with every requirement met", async ({
    page,
    openValidation,
  }) => {
    await expectNarrowFits(page, openValidation, comment);
  });

  test("[VL-R02] Text spacing keeps every text and the button's value readable", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectSpacedFits(page, comment);
  });
});
