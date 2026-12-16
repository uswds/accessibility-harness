import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-language-selector/fixture.mjs";
import {
  createWindowsContrast,
  installedPaletteTimeout,
} from "#support/windows-contrast.mjs";
import { expectForcedColorsKeepSelector } from "#components/usa-language-selector/paint.mjs";

const { withVariantInPalette } = createWindowsContrast({
  component: "language-selector",
  startFixtureServer,
});

/**
 * Scenario: a disposable Windows runner with an installed contrast palette,
 * one language selector story at the 1280px desktop width and actual Tab
 * navigation through the button and, for a list story, each link.
 * Expected: a boxed button keeps a boundary with at least 3:1 contrast with
 * the page and an unstyled one its underline, all text stays at least 4.5:1,
 * and keyboard focus paints a ring on the button and on each link.
 */
async function expectPaletteKeepsSelectorVisible(palette, variant, { boxed }) {
  await withVariantInPalette(palette, variant, (page) =>
    expectForcedColorsKeepSelector(page, { boxed }),
  );
}

for (const palette of ["light", "dark"]) {
  describe(`installed ${palette} palette`, () => {
    describe("default variant", () => {
      test(
        "[LN-W01] The button and keyboard focus stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsSelectorVisible(palette, "default", {
            boxed: true,
          });
        },
      );
    });

    describe("three-or-more variant", () => {
      test(
        "[LN-W01] The button, links and keyboard focus stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsSelectorVisible(palette, "three-or-more", {
            boxed: true,
          });
        },
      );
    });

    describe("unstyled variant", () => {
      test(
        "[LN-W01] The button, links and keyboard focus stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsSelectorVisible(palette, "unstyled", {
            boxed: false,
          });
        },
      );
    });

    describe("in-header variant", () => {
      test(
        "[LN-W01] The button, links and keyboard focus stay visible",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsSelectorVisible(palette, "in-header", {
            boxed: true,
          });
        },
      );
    });
  });
}
