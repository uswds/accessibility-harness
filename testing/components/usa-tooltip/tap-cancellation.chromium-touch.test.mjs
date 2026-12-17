import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-tooltip/fixture.mjs";
import {
  clicks,
  perceivedLabel,
  shipped,
  triggerAt,
} from "#components/usa-tooltip/tooltips.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: a trusted Chromium touch on the variant's first trigger,
 * released on it or moved to the page edge first.
 * Expected: the press clicks nothing; release on the trigger clicks it once;
 * release after moving off clicks nothing.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, async (page) => {
    const label = shipped[variant][0].name;
    await expectTouchReleaseDecides(triggerAt(page, 0), {
      ending,
      offTarget: "button, a, .usa-tooltip",
      within: ".usa-tooltip__trigger",
      describe: perceivedLabel,
      target: label,
      state: clicks,
      released: [label],
    });
  });
}

for (const shownVariant of ["default", "utility"]) {
  describe(`${shownVariant} variant`, () => {
    test("[TT-T02] Touch down does nothing and release inside activates once", async () => {
      await expectReleaseDecides(shownVariant, "release");
    });

    test("[TT-T02] Moving outside before release cancels the press", async () => {
      await expectReleaseDecides(shownVariant, "away");
    });
  });
}

describe("test pattern", () => {
  test("[TT-T02] Touch down does nothing and release inside activates once", async () => {
    await expectReleaseDecides("test", "release");
  });

  test("[TT-T02] Moving outside before release cancels the press", async () => {
    await expectReleaseDecides("test", "away");
  });
});
