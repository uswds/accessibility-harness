import { describe } from "vitest";
import { test, expect } from "#components/usa-range-slider/browser.mjs";
import {
  expectDisabledLightnessDifference,
  expectEachTextContrast,
} from "#support/color.mjs";
import { expectForcedColorsApplied } from "#support/forced-colors.mjs";
import { expectClearOfStickyHeader, stickyViewport } from "#support/layout.mjs";
import {
  expectSliderRingContrast,
  expectTabPaintsSliderRing,
  expectTrackAndThumbContrast,
  sliderSurfaces,
} from "#components/usa-range-slider/paint.mjs";
import {
  sliderLocator,
  tabToSlider,
} from "#components/usa-range-slider/slider.mjs";

/** The label, the hint and the painted readout. */
const sliderText = (page) =>
  page.locator(".usa-label, .usa-hint, .usa-range__value");

async function expectSliderTextContrast(page) {
  await expectEachTextContrast(sliderText(page), { minimumCount: 3 });
}

/**
 * A disabled slider must differ from an enabled one by at least 3:1 in
 * lightness in its track fill, its track border or its thumb fill, measured
 * with relative luminance, which ignores hue.
 */
async function expectDisabledSliderDiffersInLightness(page, openRangeSlider) {
  await openRangeSlider();
  const enabled = await sliderSurfaces(page);
  await openRangeSlider("disabled");
  expect(await sliderLocator(page).isDisabled()).toBe(true);
  const disabled = await sliderSurfaces(page);
  expectDisabledLightnessDifference(enabled, disabled, {
    description: "Disabled and enabled sliders",
  });
}

/**
 * In the consumer sticky header example, Tab brings the slider into view
 * below the header.
 */
async function expectFocusedSliderClearOfStickyHeader(page) {
  await tabToSlider(page);
  await expectClearOfStickyHeader(sliderLocator(page));
}

describe("default variant", () => {
  test("[RS-V01] Keyboard focus paints a ring around the slider", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectTabPaintsSliderRing(page);
  });

  test("[RS-V02] The focus ring has at least 3:1 contrast with adjacent colors", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectSliderRingContrast(page);
  });

  test("[RS-V03] The label, hint and painted value have at least 4.5:1 contrast", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectSliderTextContrast(page);
  });

  test("[RS-V04] The track and thumb edges have at least 3:1 contrast with adjacent colors", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider();
    await expectTrackAndThumbContrast(page);
  });

  /**
   * Scenario: emulate forced colors, read the track and thumb edges, then Tab
   * to the slider.
   * Expected: the track and thumb edges contrast at least 3:1 with the page
   * and keyboard focus paints a ring.
   */
  test(
    "[RS-V06] Forced colors paint the track, thumb and focus ring",
    { tags: ["WEBKIT-FORCED-COLORS"] },
    async ({ page, openRangeSlider }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openRangeSlider();
      await expectForcedColorsApplied(page);
      await expectTrackAndThumbContrast(page);
      await expectTabPaintsSliderRing(page);
    },
  );
});

describe("disabled variant", () => {
  /**
   * Scenario: read the track fill, track border and thumb fill in the default
   * story, then in the disabled story.
   * Expected: one of them differs from the enabled color by at least 3:1 in
   * lightness, so the unavailable state does not rest on a slight shift in
   * gray.
   */
  test(
    "[RS-V05] A disabled slider differs from an enabled one by at least 3:1 in lightness",
    { tags: ["RS-DISABLED-COLOR-ONLY"] },
    async ({ page, openRangeSlider }) => {
      await expectDisabledSliderDiffersInLightness(page, openRangeSlider);
    },
  );
});

describe("aria-disabled variant", () => {
  test("[RS-V07] Keyboard focus paints a ring around the aria-disabled slider", async ({
    page,
    openRangeSlider,
  }) => {
    await openRangeSlider("aria-disabled");
    await expectTabPaintsSliderRing(page);
  });
});

describe("consumer sticky header example", () => {
  test("[RS-V08] The focused slider stays visible below the sticky header", async ({
    page,
    openRangeSlider,
  }) => {
    await page.setViewportSize(stickyViewport);
    await openRangeSlider("default", { layout: "sticky" });
    await expectFocusedSliderClearOfStickyHeader(page);
  });
});
