import { describe } from "vitest";
import { test } from "#components/usa-banner/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { addPageStyle } from "#support/pixels.mjs";
import {
  expectGuidanceOpen,
  toggle,
} from "#components/usa-banner/assertions.mjs";
import { expectBannerFits } from "#components/usa-banner/fit.mjs";

/**
 * Scenario: check the banner's text with the guidance closed, then open it
 * with a click and check again.
 * Expected: in both states every label is painted, unclipped and inside the
 * viewport, no two overlap, and the page does not scroll horizontally.
 */
async function expectFitsClosedAndOpen(page) {
  await expectBannerFits(page);
  const button = toggle(page);
  await button.click();
  await expectGuidanceOpen(button, true);
  await expectBannerFits(page);
}

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page, and to a web component's shadow root, where
 * they apply to its host's content, then check the banner closed and open.
 * Expected: the header, the button's label and the guidance keep their text
 * readable, unclipped and apart, without horizontal scrolling.
 */
async function expectTextSpacingFits(page) {
  await addPageStyle(
    page,
    `${textSpacingCss("body")} ${textSpacingCss(":host")}`,
  );
  await expectFitsClosedAndOpen(page);
}

describe("default variant", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default");
    await expectTextSpacingFits(page);
  });

  test("[BN-R01-mobile] Text spacing keeps the mobile banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default");
    await expectFitsClosedAndOpen(page);
  });
});

describe("default-spanish variant", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("default-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R01-mobile] Text spacing keeps the mobile banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("default-spanish");
    await expectFitsClosedAndOpen(page);
  });
});

describe("mil variant", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("mil");
    await expectFitsClosedAndOpen(page);
  });
});

describe("mil-spanish variant", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("mil-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R01-mobile] Text spacing keeps the mobile banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("mil-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("mil-spanish");
    await expectFitsClosedAndOpen(page);
  });
});

describe("consumer web component example", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component");
    await expectTextSpacingFits(page);
  });

  test("[BN-R01-mobile] Text spacing keeps the mobile banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component");
    await expectFitsClosedAndOpen(page);
  });
});

describe("consumer Spanish web component example", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R01-mobile] Text spacing keeps the mobile banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component-spanish");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component-spanish");
    await expectFitsClosedAndOpen(page);
  });
});

describe("consumer mil web component example", () => {
  test("[BN-R01] Text spacing keeps the banner text readable, closed and open", async ({
    page,
    openBanner,
  }) => {
    await openBanner("web-component-mil");
    await expectTextSpacingFits(page);
  });

  test("[BN-R02] The banner fits at 320px, closed and open", async ({
    page,
    openBanner,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openBanner("web-component-mil");
    await expectFitsClosedAndOpen(page);
  });
});
