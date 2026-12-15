import { describe } from "vitest";
import { test } from "#components/usa-header/browser.mjs";
import {
  expectLabelsOnScreen,
  narrowViewport,
  textSpacingCss,
} from "#support/layout.mjs";
import { mobileViewport } from "#components/usa-header/header.mjs";
import {
  expectDesktopLabelsFit,
  expectPanelLabelsFit,
} from "#components/usa-header/fit.mjs";

/**
 * Scenario: apply the text spacing overrides (line, paragraph, letter and
 * word spacing) to the page, then check the desktop header with each submenu
 * open and the panel with each submenu expanded.
 * Expected: no label is clipped, hidden or overlapping and the page does not
 * scroll horizontally.
 */
async function expectTextSpacingFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss("body") });
  await expectDesktopLabelsFit(page, variant);
  await page.setViewportSize(mobileViewport);
  await expectPanelLabelsFit(page, variant);
}

/**
 * Scenario: a 320px window: the site title and menu button, then the open
 * panel with each submenu expanded.
 * Expected: everything fits inside the viewport without clipping, overlap or
 * horizontal scrolling.
 */
async function expectReflowAt320(page, variant) {
  await expectLabelsOnScreen(page, {
    selector: ".usa-logo__text a, .usa-menu-btn",
    noun: "Header",
    count: 2,
  });
  await expectPanelLabelsFit(page, variant);
}

for (const shownVariant of ["default", "megamenu", "extended"]) {
  describe(`${shownVariant} variant`, () => {
    test("[HD-R01] Text spacing keeps every label readable", async ({
      page,
      openHeader,
    }) => {
      await openHeader(shownVariant);
      await expectTextSpacingFits(page, shownVariant);
    });

    test("[HD-R02] The header fits at 320px", async ({ page, openHeader }) => {
      await page.setViewportSize(narrowViewport);
      await openHeader(shownVariant);
      await expectReflowAt320(page, shownVariant);
    });
  });
}

describe("extended megamenu variant", () => {
  test("[HD-R01] Text spacing keeps every label readable", async ({
    page,
    openHeader,
  }) => {
    await openHeader("extended-megamenu");
    await expectTextSpacingFits(page, "extended-megamenu");
  });

  test("[HD-R02] The header fits at 320px", async ({ page, openHeader }) => {
    await page.setViewportSize(narrowViewport);
    await openHeader("extended-megamenu");
    await expectReflowAt320(page, "extended-megamenu");
  });
});
