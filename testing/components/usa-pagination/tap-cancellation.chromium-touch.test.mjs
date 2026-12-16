import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-pagination/fixture.mjs";
import {
  clicks,
  controlAt,
  controls,
  layouts,
} from "#components/usa-pagination/pagination.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: trusted Chromium touch down on the control at `position` in the
 * first navigation, then release inside, or first move to the page edge and
 * release there.
 * Expected: nothing happens on the down event; release on the control
 * activates it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, position, ending) {
  const { label } = layouts[variant][0].items.find(
    (item) => item.position === position,
  );
  await withDevicePage(variant, (page) =>
    expectTouchReleaseDecides(controlAt(page, { nav: 0, position }), {
      ending,
      offTarget: "a, button",
      within: controls,
      describe: (element) => element.getAttribute("aria-label").trim(),
      target: label,
      state: clicks,
      released: [label],
    }),
  );
}

describe("default variant", () => {
  test("[PG-T02] Touch down does nothing and release inside activates the current page once", async () => {
    await expectReleaseDecides("default", 3, "release");
  });

  test("[PG-T02] Moving outside before release cancels the current page", async () => {
    await expectReleaseDecides("default", 3, "away");
  });
});

describe("buttons variant", () => {
  test("[PG-T02] Touch down does nothing and release inside activates a page button once", async () => {
    await expectReleaseDecides("buttons", 4, "release");
  });

  test("[PG-T02] Moving outside before release cancels a page button", async () => {
    await expectReleaseDecides("buttons", 4, "away");
  });
});
