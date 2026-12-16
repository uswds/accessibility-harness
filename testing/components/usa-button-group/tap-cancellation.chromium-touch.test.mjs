import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { trimmedText } from "#support/text.mjs";
import { startFixtureServer } from "#components/usa-button-group/fixture.mjs";
import { enabledSelector } from "#components/usa-button/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const activations = (page) =>
  page.evaluate(() => ({
    clicks: window.buttonClicks,
    // Following href="#" leaves location.hash empty, so check the URL.
    followedLink: window.location.href.endsWith("#"),
  }));

/**
 * Scenario: trusted Chromium touch down on the variant's first enabled
 * control matching `selector`, then release inside, or first move to the
 * page edge and release there.
 * Expected: nothing happens on the down event; release on the control
 * activates it once, and follows a link once; release after moving off
 * clicks or follows nothing.
 */
async function expectReleaseDecides(variant, selector, ending) {
  await withDevicePage(variant, async (page) => {
    const control = page.locator(selector).first();
    const label = await trimmedText(control);
    const isLink = await control.evaluate((element) => element.matches("a"));
    await expectTouchReleaseDecides(control, {
      ending,
      offTarget: "button, a",
      within: ".usa-button",
      describe: "text",
      target: label,
      state: activations,
      released: { clicks: [label], followedLink: isLink },
    });
  });
}

const firstButton = `button${enabledSelector}`;
const firstLink = `a${enabledSelector}`;

for (const shownVariant of ["default", "nested"]) {
  describe(`${shownVariant} variant`, () => {
    test("[BG-T02] Touch down does nothing and release inside activates once", async () => {
      await expectReleaseDecides(shownVariant, firstButton, "release");
    });

    test("[BG-T02] Moving outside before release cancels the press", async () => {
      await expectReleaseDecides(shownVariant, firstButton, "away");
    });

    test("[BG-T02] Touch down does nothing and release inside follows the link once", async () => {
      await expectReleaseDecides(shownVariant, firstLink, "release");
    });

    test("[BG-T02] Moving outside before release cancels the link", async () => {
      await expectReleaseDecides(shownVariant, firstLink, "away");
    });
  });
}

describe("segmented variant", () => {
  test("[BG-T02] Touch down does nothing and release inside activates once", async () => {
    await expectReleaseDecides("segmented", firstButton, "release");
  });

  test("[BG-T02] Moving outside before release cancels the press", async () => {
    await expectReleaseDecides("segmented", firstButton, "away");
  });
});

describe("text-wrapping variant", () => {
  test("[BG-T02] Touch down does nothing and release inside activates once", async () => {
    await expectReleaseDecides("text-wrapping", firstButton, "release");
  });

  test("[BG-T02] Moving outside before release cancels the press", async () => {
    await expectReleaseDecides("text-wrapping", firstButton, "away");
  });

  test("[BG-T02] Touch down does nothing and release inside follows the link once", async () => {
    await expectReleaseDecides("text-wrapping", firstLink, "release");
  });

  test("[BG-T02] Moving outside before release cancels the link", async () => {
    await expectReleaseDecides("text-wrapping", firstLink, "away");
  });
});
