import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import {
  galleryIcons,
  startFixtureServer,
} from "#components/usa-icon/fixture.mjs";
import { copiedMessages, copyButtons } from "#components/usa-icon/gallery.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: touch down on the first copy button, then release on it, or
 * first move to the page's left edge, off every tile, and release there.
 * Expected: the press alone copies nothing; release on the button shows the
 * copied message in its tile; release after moving off copies nothing.
 */
async function expectReleaseDecides(page, moveOff) {
  const [first] = await galleryIcons();
  await expectTouchReleaseDecides(copyButtons(page).first(), {
    ending: moveOff ? "away" : "release",
    offTarget: ".icon-example",
    within: ".icon-example",
    describe: "aria-label",
    target: `${first.name} icon.`,
    state: copiedMessages,
    released: [`${first.name} icon. Copied to clipboard!`],
  });
}

describe("default variant", () => {
  test("[IC-T02] A touch press copies nothing until release on the copy button", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, false),
    );
  });

  test("[IC-T02] Moving off the copy button before release cancels the copy", async () => {
    await withDevicePage("default", (page) => expectReleaseDecides(page, true));
  });
});
