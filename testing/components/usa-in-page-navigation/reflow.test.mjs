import { describe } from "vitest";
import { test, expect } from "#components/usa-in-page-navigation/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectNavigationFits,
  expectSectionsFit,
} from "#components/usa-in-page-navigation/fit.mjs";
import {
  aside,
  jumpWithEnter,
} from "#components/usa-in-page-navigation/navigation.mjs";

// The narrowest window that shows the navigation: USWDS shows it from the
// tablet breakpoint up.
const tabletViewport = { width: 640, height: 900 };

/**
 * Scenario: a 640px window, the narrowest that shows the navigation beside
 * the content; then Enter on the fourth link.
 * Expected: the title and links wrap inside the navigation without clipping,
 * overlap or horizontal scrolling, and Enter still moves focus to the
 * section.
 */
async function expectNavigationReflows(page, variant) {
  expect(
    await aside(page).isVisible(),
    "The navigation must be shown at 640px",
  ).toBe(true);
  await expectNavigationFits(page, variant);
  const { section } = await jumpWithEnter(page, 3);
  await expect
    .poll(() =>
      section.evaluate((heading) => heading === document.activeElement),
    )
    .toBe(true);
}

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page.
 * Expected: the title and every link stay painted, unclipped and clear of
 * each other, and the page does not scroll horizontally.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss("body") });
  await expectNavigationFits(page, variant);
}

describe("default variant", () => {
  test("[IP-R01] Every section heading fits without horizontal scrolling at 320px", async ({
    page,
    openInPageNavigation,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openInPageNavigation();
    await expectSectionsFit(page, "default");
  });

  test("[IP-R02] Links wrap inside the navigation at 640px", async ({
    page,
    openInPageNavigation,
  }) => {
    await page.setViewportSize(tabletViewport);
    await openInPageNavigation();
    await expectNavigationReflows(page, "default");
  });

  test("[IP-R03] Text spacing keeps the title and links readable", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectTextSpacingFits(page, "default");
  });
});

describe("nested headers variant", () => {
  test("[IP-R01] Every section heading fits without horizontal scrolling at 320px", async ({
    page,
    openInPageNavigation,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openInPageNavigation("nested-headers");
    await expectSectionsFit(page, "nested-headers");
  });

  test("[IP-R02] Links wrap inside the navigation at 640px", async ({
    page,
    openInPageNavigation,
  }) => {
    await page.setViewportSize(tabletViewport);
    await openInPageNavigation("nested-headers");
    await expectNavigationReflows(page, "nested-headers");
  });

  test("[IP-R03] Text spacing keeps the title and links readable", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("nested-headers");
    await expectTextSpacingFits(page, "nested-headers");
  });
});
