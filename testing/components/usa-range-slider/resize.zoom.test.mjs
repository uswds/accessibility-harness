import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-range-slider/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectTextAndSliderFit } from "#components/usa-range-slider/fit.mjs";
import {
  maximum,
  settledState,
  sliderState,
  tabToSlider,
} from "#components/usa-range-slider/slider.mjs";
import {
  expectActualZoom,
  openZoomedRangeSlider,
} from "#components/usa-range-slider/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Opens the default example in a fresh browser profile at `factor` actual tab
 * zoom, runs `check` with zoom confirmed before and after, and closes the
 * profile. A failure names the zoom it happened at.
 */
async function withZoomedRangeSlider(factor, check) {
  const zoomed = await openZoomedRangeSlider(server.url, {
    variant: "default",
    factor,
  });
  try {
    await expectActualZoom(zoomed, factor);
    await check(zoomed.page);
    await expectActualZoom(zoomed, factor);
  } catch (error) {
    error.message = `At ${factor * 100}% zoom: ${error.message}`;
    throw error;
  } finally {
    await zoomed.close();
  }
}

/** Runs `withZoomedRangeSlider` at each factor in turn. */
async function forEachZoom(factors, check) {
  for (const factor of factors) await withZoomedRangeSlider(factor, check);
}

/**
 * Expects the label, hint, slider and painted value to fit, then Tabs to the
 * slider and presses End, expecting the widest value 100 to fit too.
 */
async function expectKeyboardValueKeepsTextFit(page) {
  await expectTextAndSliderFit(page);
  await tabToSlider(page);
  await page.keyboard.press("End");
  expect(await sliderState(page)).toEqual(settledState(maximum));
  await expectTextAndSliderFit(page);
}

describe("default variant", () => {
  test("[RS-Z01] Text and the slider fit and keys set the value from 125% to 200% zoom", async () => {
    await forEachZoom(resizeFactors, expectKeyboardValueKeepsTextFit);
  });

  /** At 400% the viewport is 320px wide, as in the reflow checks. */
  test("[RS-Z02] Text and the slider fit and keys set the value at 400% zoom", async () => {
    await forEachZoom([4], expectKeyboardValueKeepsTextFit);
  });
});
