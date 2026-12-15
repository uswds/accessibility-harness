import { describe } from "vitest";
import { test } from "#components/usa-prose/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectProseFits,
  expectProseMarkersBesideItems,
  expectTableReachable,
  expectTextReflows,
} from "#components/usa-prose/fit.mjs";

describe("default variant", () => {
  /**
   * Scenario: 320px.
   * Expected: headings, paragraphs and list items, nested ones included, wrap
   * inside the viewport, their text stays painted, unclipped and clear of the
   * other blocks, and every bullet and number stays visible beside its item.
   */
  test("[PR-R01] Headings, paragraphs and list items wrap inside the viewport at 320px", async ({
    page,
    openProse,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProse();
    await expectTextReflows(page);
    await expectProseMarkersBesideItems(page);
  });

  /**
   * Scenario: 320px.
   * Expected: the caption and every header and data cell lie inside the
   * viewport, or inside a scroll container that does, so no part of the
   * table is cut off.
   */
  test(
    "[PR-R01] The caption and every table cell stay readable at 320px",
    { tags: ["PR-TABLE-CLIPPED"] },
    async ({ page, openProse }) => {
      await page.setViewportSize(narrowViewport);
      await openProse();
      await expectTableReachable(page);
    },
  );

  /**
   * Scenario: the specified line, letter and word spacing at 1280px.
   * Expected: every heading, paragraph, list item, the caption and every
   * table cell stays painted, unclipped and clear of the others, and every
   * marker stays beside its item.
   */
  test("[PR-R02] Text spacing keeps every block readable and clear of the others", async ({
    page,
    openProse,
  }) => {
    await openProse();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectProseFits(page);
    await expectProseMarkersBesideItems(page);
  });

  /**
   * Scenario: the specified line, letter and word spacing at 320px.
   * Expected: headings, paragraphs and list items still wrap inside the
   * viewport, their text stays painted, unclipped and clear of the other
   * blocks, and every marker stays beside its item.
   */
  test("[PR-R02] Text spacing keeps headings, paragraphs and list items readable at 320px", async ({
    page,
    openProse,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProse();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTextReflows(page);
    await expectProseMarkersBesideItems(page);
  });

  /**
   * Scenario: the specified line, letter and word spacing at 320px.
   * Expected: no part of the table is cut off.
   */
  test(
    "[PR-R02] Text spacing keeps every part of the table readable at 320px",
    { tags: ["PR-TABLE-CLIPPED"] },
    async ({ page, openProse }) => {
      await page.setViewportSize(narrowViewport);
      await openProse();
      await page.addStyleTag({ content: textSpacingCss() });
      await expectTableReachable(page);
    },
  );
});
