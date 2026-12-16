import { describe, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-site-alert/fixture.mjs";
import { alerts, links } from "#components/usa-site-alert/site-alert.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const clicks = recordsOf("siteAlertClicks");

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
      target: alerts[variant].links[index],
      state: clicks,
      released: [index],
    });
  });
}

describe("default variant", () => {
  test("[SA-T02] Touch down does nothing and release inside activates the link once", async () => {
    await expectReleaseDecides("default", 0, "release");
  });

  test("[SA-T02] Moving outside before release cancels the link", async () => {
    await expectReleaseDecides("default", 0, "away");
  });
});

describe("emergency-list variant", () => {
  test("[SA-T02] Touch down does nothing and release inside activates the second link once", async () => {
    await expectReleaseDecides("emergency-list", 1, "release");
  });

  test("[SA-T02] Moving outside before release cancels the second link", async () => {
    await expectReleaseDecides("emergency-list", 1, "away");
  });
});
