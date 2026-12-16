import { describe, test } from "vitest";
import { recordsOf } from "#support/activation.mjs";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-card/fixture.mjs";
import { linkLabel, links } from "#components/usa-card/cards.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

const clicks = recordsOf("cardClicks");

/**
 * Scenario: trusted Chromium touch down on the link of card `index`, then
 * release inside, or first move to the page edge and release there.
 * Expected: nothing happens on the down event; release on the link
 * activates it once; release after moving off activates nothing.
 */
async function expectReleaseDecides(variant, index, ending) {
  await withDevicePage(variant, (page) =>
    expectTouchReleaseDecides(page.locator(links).nth(index), {
      ending,
      offTarget: "a, button",
      within: links,
      describe: "text",
      target: linkLabel,
      state: clicks,
      released: [index],
    }),
  );
}

describe("default variant", () => {
  test("[CD-T02] Touch down does nothing and release inside activates the first card link once", async () => {
    await expectReleaseDecides("default", 0, "release");
  });

  test("[CD-T02] Moving outside before release cancels the first card link", async () => {
    await expectReleaseDecides("default", 0, "away");
  });
});

describe("flag variant", () => {
  test("[CD-T02] Touch down does nothing and release inside activates a flag card link once", async () => {
    await expectReleaseDecides("flag", 1, "release");
  });

  test("[CD-T02] Moving outside before release cancels a flag card link", async () => {
    await expectReleaseDecides("flag", 1, "away");
  });
});
