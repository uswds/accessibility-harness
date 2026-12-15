import { describe } from "vitest";
import { test } from "#components/usa-summary-box/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectSummaryBoxMarkersBesideItems,
  expectSummaryBoxFits,
  lengthenSummaryBox,
} from "#components/usa-summary-box/fit.mjs";

/**
 * Scenario: at 320px, lengthen the heading, the text of each item and every
 * link label to several lines.
 * Expected: the heading, items and links wrap inside the viewport and the
 * box's border without clipping or overlap, every bullet stays beside its
 * item and nothing scrolls horizontally.
 */
async function expectLongContentReflows(page) {
  await page.setViewportSize(narrowViewport);
  await lengthenSummaryBox(page);
  await expectSummaryBoxFits(page);
  await expectSummaryBoxMarkersBesideItems(page);
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then check the summary box at 1280px and, with long content, at
 * 320px.
 * Expected: the heading, items and links stay readable inside the box's
 * border without clipping or overlap, with every bullet beside its item, in
 * both layouts.
 */
async function expectTextSpacingKeepsContentReadable(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectSummaryBoxFits(page);
  await expectSummaryBoxMarkersBesideItems(page);
  await expectLongContentReflows(page);
}

describe("default variant", () => {
  test("[SB-R01] Long content wraps inside the viewport with bullets beside the items at 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectLongContentReflows(page);
  });

  test("[SB-R02] Text spacing keeps the heading, items and links readable at 1280px and 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectTextSpacingKeepsContentReadable(page);
  });
});
