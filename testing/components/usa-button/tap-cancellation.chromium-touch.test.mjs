import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { trimmedText } from "#support/text.mjs";
import { startFixtureServer } from "#components/usa-button/fixture.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const activations = (page) =>
  page.evaluate(() => ({
    clicks: window.buttonClicks,
    submissions: window.buttonSubmissions,
    // Following href="#" leaves location.hash empty, so check the URL.
    followedLink: window.location.href.endsWith("#"),
  }));

/**
 * Scenario: a trusted Chromium touch on the variant's first enabled button,
 * released on it or moved to the page edge first.
 * Expected: the press does nothing; release on the button records one click,
 * plus a submission in the form example or a followed "#" link in the links
 * example; release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, async (page) => {
    const button = page
      .locator('.usa-button:not(:disabled):not([aria-disabled="true"])')
      .first();
    const label = await trimmedText(button);
    const { isForm, isLink } = await page.evaluate(() => ({
      isForm: Boolean(document.querySelector("#button-form")),
      isLink: Boolean(document.querySelector("a.usa-button")),
    }));
    await expectTouchReleaseDecides(button, {
      ending,
      offTarget: "button, a",
      within: ".usa-button",
      describe: "text",
      target: label,
      state: activations,
      released: {
        clicks: [label],
        submissions: isForm ? [label] : [],
        followedLink: isLink,
      },
    });
  });
}

for (const shownVariant of ["default", "unstyled"]) {
  describe(`${shownVariant} variant`, () => {
    test("[BT-T02] Touch down does nothing and release inside activates once", async () => {
      await expectReleaseDecides(shownVariant, "release");
    });

    test("[BT-T02] Moving outside before release cancels the press", async () => {
      await expectReleaseDecides(shownVariant, "away");
    });
  });
}

describe("links variant", () => {
  test("[BT-T02] Touch down does nothing and release inside follows the link once", async () => {
    await expectReleaseDecides("links", "release");
  });

  test("[BT-T02] Moving outside before release cancels the link", async () => {
    await expectReleaseDecides("links", "away");
  });
});

describe("consumer form example", () => {
  test("[BT-T02] Touch down does nothing and release inside submits once", async () => {
    await expectReleaseDecides("form", "release");
  });

  test("[BT-T02] Moving outside before release cancels the submission", async () => {
    await expectReleaseDecides("form", "away");
  });
});
