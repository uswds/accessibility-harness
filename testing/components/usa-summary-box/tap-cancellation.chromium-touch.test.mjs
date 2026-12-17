import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-summary-box/fixture.mjs";
import {
  clicks,
  labels,
  links,
} from "#components/usa-summary-box/summary-box.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: touch down on the "find shelter" link, then release on it, or
 * first move to the page's left edge, off every link, and release there.
 * Expected: the press alone activates nothing; release on the link activates
 * it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(page, moveOff) {
  await expectTouchReleaseDecides(page.locator(links).first(), {
    ending: moveOff ? "away" : "release",
    offTarget: "a, button",
    within: links,
    describe: "text",
    target: labels[0],
    state: clicks,
    released: [0],
  });
}

describe("default variant", () => {
  test("[SB-T02] A touch press activates nothing until release on the link", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, false),
    );
  });

  test("[SB-T02] Moving off the link before release cancels the activation", async () => {
    await withDevicePage("default", (page) => expectReleaseDecides(page, true));
  });
});
