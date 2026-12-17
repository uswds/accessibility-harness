import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-button-group/fixture.mjs";
import { expectDisabledUseGrayText } from "#support/forced-colors.mjs";
import {
  createWindowsContrast,
  installedPaletteTimeout,
} from "#support/windows-contrast.mjs";
import {
  expectForcedBoundariesAndRings,
  expectForcedCurrentSegmentDistinct,
} from "#components/usa-button-group/assertions.mjs";

const { withVariantInPalette } = createWindowsContrast({
  component: "button-group",
  startFixtureServer,
});

for (const palette of ["light", "dark"]) {
  /**
   * Scenario: a disposable Windows runner with the installed contrast
   * palette, a headed browser that follows it, and real keyboard focus.
   * Expected: every enabled button's edge is at least 3:1 against the page,
   * labels are at least 4.5:1 and focus paints a ring, complete where segments
   * meet; the filled current segment stays distinct; disabled and aria-disabled
   * buttons use GrayText and enabled ones do not.
   */
  describe(`installed ${palette} palette`, () => {
    describe("default variant", () => {
      test(
        "[BG-W01] Button boundaries, labels and focus rings stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "default", (page) =>
            expectForcedBoundariesAndRings(page),
          );
        },
      );
    });

    describe("segmented variant", () => {
      test(
        "[BG-W01] Button boundaries, labels and focus rings stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "segmented", (page) =>
            expectForcedBoundariesAndRings(page, { complete: true }),
          );
        },
      );

      /**
       * Scenario: with the installed Windows high-contrast palette, read
       * the label and fill of the first group's filled Map segment and of its
       * outline neighbors.
       * Expected: Map differs from each of them by at least 3:1 in label or
       * fill lightness, as it does without the palette.
       */
      test(
        "[BG-W02] The current segment stays distinct from the others",
        {
          timeout: installedPaletteTimeout,
          tags: ["BG-CURRENT-FILL-FORCED-COLORS"],
        },
        async () => {
          await withVariantInPalette(
            palette,
            "segmented",
            expectForcedCurrentSegmentDistinct,
          );
        },
      );
    });

    describe("nested variant", () => {
      test(
        "[BG-W01] Button boundaries, labels and focus rings stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "nested", (page) =>
            expectForcedBoundariesAndRings(page),
          );
        },
      );
    });

    describe("disabled configurations", () => {
      test(
        "[BG-W03] Disabled buttons use GrayText",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "disabled", (page) =>
            expectDisabledUseGrayText(page, { selector: ".usa-button" }),
          );
        },
      );

      test(
        "[BG-W03] Aria-disabled buttons use GrayText",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "aria-disabled", (page) =>
            expectDisabledUseGrayText(page, { selector: ".usa-button" }),
          );
        },
      );

      test(
        "[BG-W03] Disabled segments use GrayText",
        { timeout: installedPaletteTimeout },
        async () => {
          await withVariantInPalette(palette, "segmented-disabled", (page) =>
            expectDisabledUseGrayText(page, { selector: ".usa-button" }),
          );
        },
      );

      /**
       * Scenario: with the installed Windows high-contrast palette, read
       * the text and border colors of every aria-disabled segment, filled and
       * outline.
       * Expected: each paints text and border in GrayText, like a native
       * disabled segment.
       */
      test(
        "[BG-W03] Aria-disabled segments use GrayText",
        {
          timeout: installedPaletteTimeout,
          tags: ["BT-OUTLINE-DISABLED-FORCED-COLORS"],
        },
        async () => {
          await withVariantInPalette(
            palette,
            "segmented-aria-disabled",
            (page) =>
              expectDisabledUseGrayText(page, { selector: ".usa-button" }),
          );
        },
      );
    });
  });
}
