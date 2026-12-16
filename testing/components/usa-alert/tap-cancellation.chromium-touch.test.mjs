import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-alert/fixture.mjs";
import {
  alertLinks,
  clicks,
  storyLink,
} from "#components/usa-alert/alerts.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 * At its 412px width every alert's link wraps onto two lines, so the touch
 * lands on the center of the link's first line.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: trusted Chromium touch down on the alert's link, then release
 * inside, or first move to the page edge and release there.
 * Expected: nothing happens on the down event; release on the link activates
 * it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, (page) =>
    expectTouchReleaseDecides(page.locator(alertLinks), {
      ending,
      line: 0,
      offTarget: "a, button",
      within: alertLinks,
      describe: "text",
      target: storyLink,
      state: clicks,
      released: [storyLink],
    }),
  );
}

for (const shownVariant of ["error", "test"]) {
  describe(`${shownVariant} variant`, () => {
    test("[AL-T02] Touch down does nothing and release inside activates the alert's link once", async () => {
      await expectReleaseDecides(shownVariant, "release");
    });

    test("[AL-T02] Moving outside before release cancels the alert's link", async () => {
      await expectReleaseDecides(shownVariant, "away");
    });
  });
}
