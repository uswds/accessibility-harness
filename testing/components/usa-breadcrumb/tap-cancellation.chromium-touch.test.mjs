import { describe, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-breadcrumb/fixture.mjs";
import {
  links,
  parentLink,
  trails,
} from "#components/usa-breadcrumb/breadcrumb.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation, 412px wide, shows only the parent
 * link; it is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const clicks = recordsOf("breadcrumbClicks");

/**
 * Scenario: touch down on the parent link, then release on it, or first move
 * to the page's edge, off every link, and release there.
 * Expected: the press alone activates nothing; release on the link activates
 * it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(page, variant, moveOff) {
  const labels = trails[variant].links;
  const parent = labels.length - 1;
  await expectTouchReleaseDecides(page.locator(parentLink), {
    ending: moveOff ? "away" : "release",
    offTarget: "a, button",
    within: links,
    describe: "text",
    target: labels[parent],
    state: clicks,
    released: [parent],
  });
}

for (const shownVariant of ["default", "truncate"]) {
  describe(`${shownVariant} variant`, () => {
    test("[BC-T02] A touch press activates nothing until release on the parent link", async () => {
      await withDevicePage(shownVariant, (page) =>
        expectReleaseDecides(page, shownVariant, false),
      );
    });

    test("[BC-T02] Moving off the parent link before release cancels it", async () => {
      await withDevicePage(shownVariant, (page) =>
        expectReleaseDecides(page, shownVariant, true),
      );
    });
  });
}

describe("metadata integration", () => {
  test("[BC-T02] A touch press activates nothing until release on the parent link", async () => {
    await withDevicePage("metadata", (page) =>
      expectReleaseDecides(page, "metadata", false),
    );
  });

  test("[BC-T02] Moving off the parent link before release cancels it", async () => {
    await withDevicePage("metadata", (page) =>
      expectReleaseDecides(page, "metadata", true),
    );
  });
});
