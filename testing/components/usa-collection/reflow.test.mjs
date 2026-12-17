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

describe("default variant", () => {
  test("[CL-R01] Long titles wrap inside the viewport at 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectLongTitlesReflow(page, "default");
  });

  test("[CL-R02] Text spacing keeps every title and item text readable at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("default");
    await expectTextSpacingKeepsTextReadable(page, "default");
  });
});

describe("fancy-date variant", () => {
  test("[CL-R01] Long titles wrap inside the viewport at 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectLongTitlesReflow(page, "fancy-date");
  });

  test("[CL-R02] Text spacing keeps every title and item text readable at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("fancy-date");
    await expectTextSpacingKeepsTextReadable(page, "fancy-date");
  });
});

describe("media variant", () => {
  test("[CL-R01] Long titles wrap inside the viewport at 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectLongTitlesReflow(page, "media");
  });

  test("[CL-R02] Text spacing keeps every title and item text readable at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("media");
    await expectTextSpacingKeepsTextReadable(page, "media");
  });
});

describe("only-headers variant", () => {
  test("[CL-R01] Long titles wrap inside the viewport at 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectLongTitlesReflow(page, "only-headers");
  });

  test("[CL-R02] Text spacing keeps every title and item text readable at 1280px and 320px", async ({
    page,
    openCollection,
  }) => {
    await openCollection("only-headers");
    await expectTextSpacingKeepsTextReadable(page, "only-headers");
  });
});
