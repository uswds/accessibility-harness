import { describe } from "vitest";
import { test, expect } from "#components/usa-prose/browser.mjs";
import { expectEachTextContrast } from "#support/color.mjs";

/**
 * Every element of the example that holds text of its own: the headings,
 * paragraphs, the bold lead-in, list items, caption and table cells.
 */
const textElements = (page) =>
  page.locator(
    "#prose-example :is(h1, h2, h3, h4, h5, p, strong, li, caption, th, td)",
  );

/**
 * The 7 headings, 7 paragraphs, the bold lead-in, 17 list items, the caption
 * and 15 table cells.
 */
const textElementCount = 48;

/**
 * Each text element has at least 4.5:1 contrast with the background painted
 * behind it.
 */
async function expectProseTextContrast(page) {
  expect(await textElements(page).count(), "Text element count").toBe(
    textElementCount,
  );
  await expectEachTextContrast(textElements(page));
}

describe("default variant", () => {
  /**
   * Expected: headings, paragraphs, list items, the caption and the table's
   * header and data cells each have at least 4.5:1 contrast with the white or
   * gray background behind them.
   */
  test("[PR-V01] Every heading, paragraph, list item and table cell has at least 4.5:1 contrast", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await expectProseTextContrast(page);
  });
});
