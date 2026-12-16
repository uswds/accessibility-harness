import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-identifier/fixture.mjs";
import {
  clicks,
  links,
  linksOf,
} from "#components/usa-identifier/identifier.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: touch down on link `index`, then release on it, or first move to
 * the page's left edge, off every link, and release there.
 * Expected: the press alone activates nothing; release on the link
 * activates it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(page, variant, index, moveOff) {
  await expectTouchReleaseDecides(page.locator(links).nth(index), {
    ending: moveOff ? "away" : "release",
    offTarget: "a",
    within: links,
    describe: (element) =>
      element.textContent.trim() ||
      element.querySelector("img")?.getAttribute("alt"),
    target: linksOf(variant)[index].label,
    state: clicks,
    released: [index],
  });
}

describe("default variant", () => {
  test("[ID-T02] Touch down does nothing and release inside activates the logo once", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, "default", 0, false),
    );
  });

  test("[ID-T02] Moving outside before release cancels the logo", async () => {
    await withDevicePage("default", (page) =>
      expectReleaseDecides(page, "default", 0, true),
    );
  });
});

describe("multiple-logos-spanish variant", () => {
  test("[ID-T02] Touch down does nothing and release inside activates a required link once", async () => {
    await withDevicePage("multiple-logos-spanish", (page) =>
      expectReleaseDecides(page, "multiple-logos-spanish", 7, false),
    );
  });

  test("[ID-T02] Moving outside before release cancels a required link", async () => {
    await withDevicePage("multiple-logos-spanish", (page) =>
      expectReleaseDecides(page, "multiple-logos-spanish", 7, true),
    );
  });
});
