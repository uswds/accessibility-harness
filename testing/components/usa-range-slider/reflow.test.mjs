import { describe } from "vitest";
import { test, expect } from "#components/usa-range-slider/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectTextAndSliderFit } from "#components/usa-range-slider/fit.mjs";
import {
  maximum,
  settledState,
  sliderState,
  tabToSlider,
} from "#components/usa-range-slider/slider.mjs";

/** Sets the widest value, whose painted readout has three digits. */
async function showMaximum(page) {
  await tabToSlider(page);
  await page.keyboard.press("End");
  expect(await sliderState(page)).toEqual(settledState(maximum));
}

describe("default variant", () => {
  test("[RS-R01] Text and the slider fit at 320px", async ({
    page,
    openRangeSlider,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openRangeSlider();
    await expectTextAndSliderFit(page);
  });

  /**
   * The widest value, 100, spills out of the painted value's 5% box into the
   * page gutter, so the check needs it to stay visible and unobscured.
   */
  test("[RS-R01] Text and the slider fit at 320px at the maximum value", async ({
    page,
    openRangeSlider,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openRangeSlider();
    await showMaximum(page);
    await expectTextAndSliderFit(page);
  });

  test("[RS-R02] Text spacing keeps text and the slider fully visible", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTextAndSliderFit(page);
  });

  test("[RS-R02] Text spacing keeps text and the slider fully visible at the maximum value", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await page.addStyleTag({ content: textSpacingCss() });
    await showMaximum(page);
    await expectTextAndSliderFit(page);
  });
});
