import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-search/fixture.mjs";
import {
  submissions,
  submit,
  typeQuery,
} from "#components/usa-search/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation, 412px wide, shows the button's
 * icon; it is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: type a query, touch down on the button, then release on it, or
 * first move to the page's left edge, off the form, and release there.
 * Expected: the press alone submits nothing; release on the button submits
 * the query once; release after moving off submits nothing.
 */
async function expectReleaseDecides(page, moveOff) {
  const entries = await typeQuery(page);
  await expectTouchReleaseDecides(submit(page), {
    ending: moveOff ? "away" : "release",
    offTarget: ".usa-search",
    within: "button",
    describe: (element) => element.tagName.toLowerCase(),
    target: "button",
    state: submissions,
    released: [entries],
  });
}

describe("default variant", () => {
  test("[SR-T02] A touch press submits nothing until release on the button", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, false),
    );
  });

  test("[SR-T02] Moving off the button before release cancels the submission", async () => {
    await withDevicePage("default", (page) => expectReleaseDecides(page, true));
  });
});

for (const variant of ["big", "small"]) {
  describe(`${variant} variant`, () => {
    test("[SR-T02] A touch press submits nothing until release on the button", async () => {
      await withDevicePage(variant, (page) =>
        expectReleaseDecides(page, false),
      );
    });

    test("[SR-T02] Moving off the button before release cancels the submission", async () => {
      await withDevicePage(variant, (page) => expectReleaseDecides(page, true));
    });
  });
}
