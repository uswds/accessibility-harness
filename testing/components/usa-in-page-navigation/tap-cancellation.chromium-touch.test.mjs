import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  rotateToLandscape,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-in-page-navigation/fixture.mjs";
import { settleScroll } from "#support/isolation.mjs";
import { navLinks } from "#components/usa-in-page-navigation/navigation.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 * In portrait the phone is narrower than the tablet breakpoint, where USWDS
 * hides the navigation, so each test turns it to landscape.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * Scenario: trusted Chromium touch down on the fourth link, then release on
 * it, or first move outside the navigation and release there.
 * Expected: the press scrolls nothing and keeps the URL; the release on the
 * link jumps down, setting the hash to the link's section; the cancelled
 * touch scrolls nothing and keeps the URL.
 */
async function expectReleaseDecides(variant, ending) {
  await withDevicePage(variant, async (page) => {
    await rotateToLandscape(page);
    const link = navLinks(page).nth(3);
    const href = await link.getAttribute("href");
    const start = await page.evaluate(() => window.scrollY);
    await expectTouchReleaseDecides(link, {
      ending,
      scroll: false,
      offTarget: ".usa-in-page-nav",
      within: ".usa-in-page-nav__link",
      describe: "href",
      target: href,
      // The URL and, once any smooth scroll ends, which way the page moved.
      state: async () => ({
        scroll: Math.sign((await settleScroll(page)) - start),
        url: await page.evaluate(() => window.location.href),
      }),
      released: ({ url }) => ({ scroll: 1, url: new URL(href, url).href }),
    });
  });
}

describe("default variant", () => {
  test("[IP-T02] A touch press jumps nowhere until release on the link", async () => {
    await expectReleaseDecides("default", "release");
  });

  test("[IP-T02] Moving outside before release cancels the jump", async () => {
    await expectReleaseDecides("default", "away");
  });
});
