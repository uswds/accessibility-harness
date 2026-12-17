import { describe } from "vitest";
import { test } from "#components/usa-layout-grid/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  cellText,
  documentationText,
  expectGridTextFits,
} from "#components/usa-layout-grid/fit.mjs";

describe("consumer grid example", () => {
  /**
   * Scenario: responsive, fixed, auto and fill columns, offsets, a large gap
   * and a nested grid at 320px.
   * Expected: responsive columns stack, and all column text is painted,
   * unclipped, not overlapping, inside the viewport and reachable without
   * horizontal scrolling.
   */
  test("[LG-R01] Column text fits at 320px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLayoutGrid("grid");
    await expectGridTextFits(page, { selector: cellText, count: 18 });
  });

  /**
   * Scenario: increased line, paragraph, letter and word spacing on
   * responsive, fixed, auto and fill columns, offsets, a large gap and a
   * nested grid, at 320px and 1280px.
   * Expected: all column text is unclipped, not overlapping and inside the
   * viewport.
   */
  test("[LG-R03] Text spacing keeps column text readable at 320px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLayoutGrid("grid");
    await page.addStyleTag({ content: textSpacingCss("*") });
    await expectGridTextFits(page, { selector: cellText, count: 18 });
  });

  test("[LG-R03] Text spacing keeps column text readable at 1280px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openLayoutGrid("grid");
    await page.addStyleTag({ content: textSpacingCss("*") });
    await expectGridTextFits(page, { selector: cellText, count: 18 });
  });
});

describe("default variant", () => {
  /**
   * Scenario: the shipped documentation page at 320px.
   * Expected: headings, paragraphs and the small-screen sidenav links are
   * painted, unclipped, not overlapping, inside the viewport and reachable
   * without horizontal scrolling.
   */
  test("[LG-R01] Main content and sidenav text fit at 320px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLayoutGrid("default");
    await expectGridTextFits(page, {
      selector: documentationText.small,
      count: 19,
    });
  });

  /**
   * Scenario: text spacing on the shipped documentation page, with the
   * sidenav below the main content at 320px and beside it at 1280px.
   * Expected: headings, paragraphs and sidenav links are unclipped, not
   * overlapping and inside the viewport.
   */
  test("[LG-R03] Text spacing keeps main content and sidenav text readable at 320px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLayoutGrid("default");
    await page.addStyleTag({ content: textSpacingCss("*") });
    await expectGridTextFits(page, {
      selector: documentationText.small,
      count: 19,
    });
  });

  test("[LG-R03] Text spacing keeps main content and sidenav text readable at 1280px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openLayoutGrid("default");
    await page.addStyleTag({ content: textSpacingCss("*") });
    await expectGridTextFits(page, {
      selector: documentationText.desktop,
      count: 19,
    });
  });
});

describe("consumer gaps example", () => {
  /**
   * Scenario: a row of two `grid-col-6` columns in a grid container for every
   * documented gap (`grid-gap`, sm, md, lg, 0, 2px, 05 and 1 to 6), at 320px.
   * `grid-gap-5` and `grid-gap-6` pull the row 4px and 8px past the
   * container's padding.
   * Expected: all text stays inside the viewport, unclipped and not
   * overlapping, and the page cannot be scrolled horizontally.
   */
  test("[LG-R02] Rows with every documented gap fit at 320px", async ({
    page,
    openLayoutGrid,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openLayoutGrid("gaps");
    await expectGridTextFits(page, { selector: cellText, count: 26 });
  });
});
