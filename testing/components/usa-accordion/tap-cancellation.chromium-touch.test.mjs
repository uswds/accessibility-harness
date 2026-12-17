import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-accordion/fixture.mjs";
import {
  buttonAt,
  expectOpenPanels,
  panelStates,
} from "#components/usa-accordion/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: trusted Chromium touch down on the second button, then release
 * on it, or first move outside the accordion and release there.
 * Expected: the press changes nothing; the release on the button opens the
 * second panel and closes the first; the cancelled touch leaves every panel
 * as it was.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, async (page) => {
    const button = buttonAt(page, 1);
    await expectOpenPanels(page, [0]);
    await expectTouchReleaseDecides(button, {
      ending,
      offTarget: ".usa-accordion",
      within: ".usa-accordion__button",
      describe: "aria-controls",
      target: await button.getAttribute("aria-controls"),
      state: panelStates,
      // The first panel is open, so opening the second swaps their states.
      released: ([first, second, ...rest]) => [second, first, ...rest],
    });
  });
}

describe("default variant", () => {
  test("[AC-T02] A touch press toggles nothing until release on the button", async () => {
    await expectReleaseDecides("default", "release");
  });

  test("[AC-T02] Moving outside before release cancels the toggle", async () => {
    await expectReleaseDecides("default", "away");
  });
});
