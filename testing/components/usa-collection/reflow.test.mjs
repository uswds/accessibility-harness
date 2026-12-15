import { describe } from "vitest";
import { test } from "#components/usa-collection/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectCollectionFits,
  lengthenTitles,
} from "#components/usa-collection/fit.mjs";

/**
 * Scenario: at 320px, lengthen every title to several lines.
 * Expected: every title, description, author, date, source, tag, calendar
 * date and picture stays inside the viewport, text wraps without clipping
 * or overlap, and nothing scrolls horizontally.
 */
async function expectLongTitlesReflow(page, variant) {
  await page.setViewportSize(narrowViewport);
  await lengthenTitles(page);
  await expectCollectionFits(page, variant);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the collection at 1280px.
 * Expected: every text part stays inside its element without clipping or
 * overlap.
 */
async function expectSpacedCollectionFits(page, variant) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectCollectionFits(page, variant);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the collection at 1280px and, with long titles, at 320px.
 * Expected: every text part stays inside its element without clipping or
 * overlap in both layouts.
 */
async function expectTextSpacingKeepsTextReadable(page, variant) {
  await expectSpacedCollectionFits(page, variant);
  await expectLongTitlesReflow(page, variant);
}

for (const shownVariant of ["default", "fancy-date", "media", "only-headers"]) {
  describe(`${shownVariant} variant`, () => {
    test("[CL-R01] Long titles wrap inside the viewport at 320px", async ({
      page,
      openCollection,
    }) => {
      await openCollection(shownVariant);
      await expectLongTitlesReflow(page, shownVariant);
    });

    test("[CL-R02] Text spacing keeps every title and item text readable at 1280px and 320px", async ({
      page,
      openCollection,
    }) => {
      await openCollection(shownVariant);
      await expectTextSpacingKeepsTextReadable(page, shownVariant);
    });
  });
}
