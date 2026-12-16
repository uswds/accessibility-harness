import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-banner/fixture.mjs";
import {
  createWindowsContrast,
  installedPaletteTimeout,
} from "#support/windows-contrast.mjs";
import {
  expectForcedColorsKeepClosedBanner,
  expectForcedColorsKeepClosedFocus,
  expectForcedColorsKeepOpenBanner,
} from "#components/usa-banner/paint.mjs";

const { withVariantInPalette } = createWindowsContrast({
  component: "banner",
  startFixtureServer,
});

/**
 * Scenario: a disposable Windows runner with an installed contrast palette,
 * one banner story at the 1280px desktop width and Enter to open the
 * guidance.
 * Expected: the header and action text stay at least 4.5:1, the action text
 * keeps its underline, the chevron keeps 3:1, and the open guidance's text,
 * chevron and lock icon stay visible.
 */
async function expectPaletteKeepsBannerVisible(palette, variant) {
  await withVariantInPalette(palette, variant, async (page) => {
    await expectForcedColorsKeepClosedBanner(page);
    await expectForcedColorsKeepOpenBanner(page);
  });
}

/**
 * Scenario: a disposable Windows runner with an installed contrast palette,
 * one banner story at the 1280px desktop width and actual Tab navigation to
 * the button.
 * Expected: keyboard focus paints a ring on the button.
 */
async function expectPaletteKeepsFocusVisible(palette, variant) {
  await withVariantInPalette(
    palette,
    variant,
    expectForcedColorsKeepClosedFocus,
  );
}

for (const palette of ["light", "dark"]) {
  describe(`installed ${palette} palette`, () => {
    describe("default variant", () => {
      test(
        "[BN-W01] The banner and its icons stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsBannerVisible(palette, "default");
        },
      );

      test(
        "[BN-W02] Keyboard focus stays visible on the closed banner's button",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsFocusVisible(palette, "default");
        },
      );
    });

    describe("default-spanish variant", () => {
      test(
        "[BN-W01] The banner and its icons stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsBannerVisible(palette, "default-spanish");
        },
      );

      test(
        "[BN-W02] Keyboard focus stays visible on the closed banner's button",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsFocusVisible(palette, "default-spanish");
        },
      );
    });

    describe("mil variant", () => {
      test(
        "[BN-W01] The banner and its icons stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsBannerVisible(palette, "mil");
        },
      );

      test(
        "[BN-W02] Keyboard focus stays visible on the closed banner's button",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsFocusVisible(palette, "mil");
        },
      );
    });

    describe("mil-spanish variant", () => {
      test(
        "[BN-W01] The banner and its icons stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsBannerVisible(palette, "mil-spanish");
        },
      );

      test(
        "[BN-W02] Keyboard focus stays visible on the closed banner's button",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsFocusVisible(palette, "mil-spanish");
        },
      );
    });
  });
}
