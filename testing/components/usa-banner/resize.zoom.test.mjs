import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-banner/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectFocusOn } from "#support/focus.mjs";
import {
  after,
  expectGuidanceOpen,
  tabToToggle,
} from "#components/usa-banner/assertions.mjs";
import { expectBannerFits } from "#components/usa-banner/fit.mjs";
import {
  expectActualZoom,
  openZoomedBanner,
} from "#components/usa-banner/zoom.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * Tab to the button and check the banner fits, open the guidance with Enter
 * and check again, then Tab on to the control after the banner.
 */
async function exerciseAtZoom(page) {
  const button = await tabToToggle(page);
  await expectBannerFits(page);
  await page.keyboard.press("Enter");
  await expectGuidanceOpen(button, true);
  await expectBannerFits(page);
  await page.keyboard.press("Tab");
  await expectFocusOn(page, page.locator(after), after);
}

/** Each factor gets a fresh browser profile zoomed to that factor. */
async function expectUsableAtZoom(variant, factors) {
  for (const factor of factors) {
    const zoomed = await openZoomedBanner(server.url, { variant, factor });
    try {
      const current = await expectActualZoom(zoomed, factor);
      if (factor === 4)
        expect(current.width, "Zoomed viewport width").toBe(320);
      await exerciseAtZoom(zoomed.page);
      await expectActualZoom(zoomed, factor);
    } catch (error) {
      error.message = `${factor * 100}%: ${error.message}`;
      throw error;
    } finally {
      await zoomed.close();
    }
  }
}

describe("default variant", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("default", [4]);
  });
});

describe("default-spanish variant", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default-spanish", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("default-spanish", [4]);
  });
});

describe("mil variant", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("mil", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("mil", [4]);
  });
});

describe("mil-spanish variant", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("mil-spanish", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("mil-spanish", [4]);
  });
});

describe("consumer web component example", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("web-component", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("web-component", [4]);
  });
});

describe("consumer Spanish web component example", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("web-component-spanish", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("web-component-spanish", [4]);
  });
});

describe("consumer mil web component example", () => {
  /**
   * Scenario: fresh-profile Chromium tab zoom at 125%, 150%, 175% and 200%.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z01] The banner fits and works by keyboard from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("web-component-mil", resizeFactors);
  });

  /**
   * Scenario: fresh-profile Chromium tab zoom at 400%, a 320px viewport.
   * Expected: the banner fits without clipping or horizontal scrolling,
   * closed and open, and the keyboard opens the guidance and moves on.
   */
  test("[BN-Z02] The banner fits and works by keyboard at 400% zoom", async () => {
    await expectUsableAtZoom("web-component-mil", [4]);
  });
});
