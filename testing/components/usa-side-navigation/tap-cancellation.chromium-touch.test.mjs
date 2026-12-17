import { describe, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-side-navigation/fixture.mjs";
import { layouts, links } from "#components/usa-side-navigation/sidenav.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const clicks = recordsOf("sidenavClicks");

/**
 * Scenario: a trusted Chromium touch on link `index`, released on it or
 * moved to the page edge first.
 * Expected: the press does nothing; release on the link activates it once;
 * release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, index, ending) {
  await withDevicePage(variant, async (page) => {
    await expectTouchReleaseDecides(page.locator(links).nth(index), {
      ending,
      offTarget: "a, button",
      within: links,
      describe: "text",
      target: layouts[variant][index].label,
      state: clicks,
      released: [index],
    });
  });
}

describe("default variant", () => {
  test("[SN-T02] Touch down does nothing and release inside activates the current link once", async () => {
    await expectReleaseDecides("default", 0, "release");
  });

  test("[SN-T02] Moving outside before release cancels the current link", async () => {
    await expectReleaseDecides("default", 0, "away");
  });
});

describe("three-levels variant", () => {
  test("[SN-T02] Touch down does nothing and release inside activates a grandchild link once", async () => {
    await expectReleaseDecides("three-levels", 5, "release");
  });

  test("[SN-T02] Moving outside before release cancels a grandchild link", async () => {
    await expectReleaseDecides("three-levels", 5, "away");
  });
});
