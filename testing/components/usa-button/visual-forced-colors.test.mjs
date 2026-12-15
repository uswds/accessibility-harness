import { describe } from "vitest";
import { test } from "#components/usa-button/browser.mjs";
import {
  expectDisabledUseGrayText,
  expectForcedColorsApplied,
} from "#support/forced-colors.mjs";
import {
  expectEnabledTextContrast,
  expectFocusRingOnEachFocusableButton,
  expectForcedBoundaries,
  expectUnstyledUnderlinedInEachState,
} from "#components/usa-button/assertions.mjs";

/**
 * Scenario: emulate forced colors on the default story, check that the browser
 * substitutes system colors, then sample boundaries, labels, underlines,
 * disabled colors and focus rings.
 * Expected: boundaries, labels, underlines and focus rings stay visible with
 * the system palette in place, and disabled buttons use GrayText.
 */
describe(
  "default variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    /**
     * Scenario: emulate forced colors, sample every enabled boxed button and
     * Tab onto each focusable button.
     * Expected: each box edge is at least 3:1 against the page, each label at
     * least 4.5:1, and focus paints a ring.
     */
    test("[BT-V08] Forced colors keep button boundaries, labels and focus rings visible", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("default");
      await expectForcedBoundaries(page);
      await expectFocusRingOnEachFocusableButton(page);
    });

    /**
     * Scenario: emulate forced colors and sample each unstyled button idle,
     * hovered, pressed and keyboard-focused.
     * Expected: the underline survives the system palette.
     */
    test("[BT-V09] Forced colors keep unstyled buttons underlined", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("default");
      await expectForcedColorsApplied(page);
      await expectUnstyledUnderlinedInEachState(page);
    });

    /**
     * Scenario: emulate forced colors and read the disabled, aria-disabled and
     * enabled buttons' text and border colors.
     * Expected: disabled and aria-disabled buttons use GrayText, like native
     * disabled controls, and enabled buttons do not.
     */
    test("[BT-V10] Forced colors paint disabled buttons in GrayText", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("default");
      await expectDisabledUseGrayText(page, { selector: ".usa-button" });
    });
  },
);

/**
 * Scenario: emulate forced colors on the outline story, check that the browser
 * substitutes system colors, then sample boundaries, labels, underlines,
 * disabled colors and focus rings.
 * Expected: boundaries, labels, underlines and focus rings stay visible with
 * the system palette in place, and disabled buttons use GrayText.
 */
describe(
  "outline variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    /**
     * Scenario: emulate forced colors on the outline story, check every
     * enabled boxed button's edge and label, then Tab onto each focusable
     * button.
     * Expected: each edge and label contrasts with the page and fill, and
     * focus paints a visible ring.
     */
    test("[BT-V08] Forced colors keep button boundaries, labels and focus rings visible", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("outline");
      await expectForcedBoundaries(page);
      await expectFocusRingOnEachFocusableButton(page);
    });

    test("[BT-V09] Forced colors keep unstyled buttons underlined", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("outline");
      await expectForcedColorsApplied(page);
      await expectUnstyledUnderlinedInEachState(page);
    });

    /**
     * Scenario: emulate forced colors on the outline story and read each
     * button's text and border colors.
     * Expected: the disabled and aria-disabled outline buttons paint text and
     * border in GrayText, like native disabled controls; enabled ones do not.
     */
    test(
      "[BT-V10] Forced colors paint disabled buttons in GrayText",
      { tags: ["BT-OUTLINE-DISABLED-FORCED-COLORS"] },
      async ({ page, openButton }) => {
        await page.emulateMedia({ forcedColors: "active" });
        await openButton("outline");
        await expectDisabledUseGrayText(page, { selector: ".usa-button" });
      },
    );
  },
);

/**
 * Scenario: emulate forced colors on the outline-inverse story, check that
 * the browser substitutes system colors, then sample boundaries, labels,
 * underlines, disabled colors and focus rings.
 * Expected: boundaries, labels, underlines and focus rings stay visible with
 * the system palette in place, and disabled buttons use GrayText.
 */
describe(
  "outline-inverse variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    /**
     * Scenario: emulate forced colors on the outline-inverse story, check
     * every enabled boxed button's edge and label, then Tab onto each
     * focusable button.
     * Expected: each edge and label contrasts with the page and fill, and
     * focus paints a visible ring.
     */
    test("[BT-V08] Forced colors keep button boundaries, labels and focus rings visible", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("outline-inverse");
      await expectForcedBoundaries(page);
      await expectFocusRingOnEachFocusableButton(page);
    });

    test("[BT-V09] Forced colors keep unstyled buttons underlined", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("outline-inverse");
      await expectForcedColorsApplied(page);
      await expectUnstyledUnderlinedInEachState(page);
    });

    test("[BT-V10] Forced colors paint disabled buttons in GrayText", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("outline-inverse");
      await expectDisabledUseGrayText(page, { selector: ".usa-button" });
    });
  },
);

/**
 * Scenario: emulate forced colors on the unstyled story, check that the browser
 * substitutes system colors, then sample boundaries, labels, underlines,
 * disabled colors and focus rings.
 * Expected: boundaries, labels, underlines and focus rings stay visible with
 * the system palette in place, and disabled buttons use GrayText.
 */
describe(
  "unstyled variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[BT-V08] Forced colors keep button boundaries, labels and focus rings visible", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("unstyled");
      // Unstyled buttons have no box to bound; their labels and rings stay.
      await expectForcedColorsApplied(page);
      await expectEnabledTextContrast(page, "forced colors");
      await expectFocusRingOnEachFocusableButton(page);
    });

    test("[BT-V09] Forced colors keep unstyled buttons underlined", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("unstyled");
      await expectForcedColorsApplied(page);
      await expectUnstyledUnderlinedInEachState(page);
    });

    test("[BT-V10] Forced colors paint disabled buttons in GrayText", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("unstyled");
      await expectDisabledUseGrayText(page, { selector: ".usa-button" });
    });
  },
);

/**
 * Scenario: emulate forced colors on the links story, check that the browser
 * substitutes system colors, then sample boundaries, labels, underlines,
 * disabled colors and focus rings.
 * Expected: boundaries, labels, underlines and focus rings stay visible with
 * the system palette in place, and disabled buttons use GrayText.
 */
describe(
  "links variant in forced colors",
  { tags: ["WEBKIT-FORCED-COLORS"] },
  () => {
    test("[BT-V08] Forced colors keep button boundaries, labels and focus rings visible", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("links");
      await expectForcedBoundaries(page);
      await expectFocusRingOnEachFocusableButton(page);
    });

    test("[BT-V09] Forced colors keep unstyled buttons underlined", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("links");
      await expectForcedColorsApplied(page);
      await expectUnstyledUnderlinedInEachState(page);
    });

    test("[BT-V10] Forced colors paint disabled buttons in GrayText", async ({
      page,
      openButton,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      await openButton("links");
      await expectDisabledUseGrayText(page, { selector: ".usa-button" });
    });
  },
);
