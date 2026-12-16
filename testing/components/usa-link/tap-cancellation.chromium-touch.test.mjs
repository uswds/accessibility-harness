import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-link/fixture.mjs";
import {
  layouts,
  linkClicks,
  links,
  routeExternalLinks,
} from "#components/usa-link/links.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Answers the external site offline, then touches link `index`.
 * Scenario: trusted Chromium touch down on the link, then release inside, or
 * first move to the page edge and release there.
 * Expected: nothing happens on the down event; release on the link
 * activates it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, index, ending) {
  await withDevicePage(variant, async (page) => {
    await routeExternalLinks(page);
    await expectTouchReleaseDecides(page.locator(links).nth(index), {
      ending,
      offTarget: "a, button",
      within: links,
      describe: "text",
      target: layouts[variant][index].label,
      state: linkClicks,
      released: [index],
    });
  });
}

describe("default variant", () => {
  test("[LK-T02] Touch down does nothing and release inside activates a text link once", async () => {
    await expectReleaseDecides("default", 0, "release");
  });

  test("[LK-T02] Moving outside before release cancels a text link", async () => {
    await expectReleaseDecides("default", 0, "away");
  });

  test("[LK-T02] Touch down does nothing and release inside activates an external link once", async () => {
    await expectReleaseDecides("default", 2, "release");
  });

  test("[LK-T02] Moving outside before release cancels an external link", async () => {
    await expectReleaseDecides("default", 2, "away");
  });
});
