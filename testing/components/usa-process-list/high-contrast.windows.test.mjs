import { describe, test } from "vitest";
import { startFixtureServer } from "#components/usa-process-list/fixture.mjs";
import {
  createWindowsContrast,
  installedPaletteTimeout,
} from "#support/windows-contrast.mjs";
import { expectForcedColorsKeepStepsReadable } from "#components/usa-process-list/paint.mjs";

const { withVariantInPalette } = createWindowsContrast({
  component: "process-list",
  startFixtureServer,
});

/**
 * Scenario: a disposable Windows runner with an installed contrast palette
 * and `variant`, whose steps show `count` titles, descriptions and nested
 * items.
 * Expected: each number keeps at least 4.5:1 contrast with the system fill
 * of its circle and stays painted inside it, and the step text keeps at least
 * 4.5:1 contrast with the page.
 */
async function expectPaletteKeepsStepsReadable(palette, variant, count) {
  await withVariantInPalette(palette, variant, (page) =>
    expectForcedColorsKeepStepsReadable(page, count, {
      state: `${palette} palette`,
    }),
  );
}

for (const palette of ["light", "dark"]) {
  describe(`installed ${palette} palette`, () => {
    describe("default variant", () => {
      test(
        "[PL-W01] Step numbers and step text stay readable",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsStepsReadable(palette, "default", 9);
        },
      );
    });

    describe("custom-sizing variant", () => {
      test(
        "[PL-W01] Step numbers and step text stay readable",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsStepsReadable(palette, "custom-sizing", 6);
        },
      );
    });

    describe("no-text variant", () => {
      test(
        "[PL-W01] Step numbers and step titles stay readable",
        { timeout: installedPaletteTimeout },
        async () => {
          await expectPaletteKeepsStepsReadable(palette, "no-text", 3);
        },
      );
    });
  });
}
