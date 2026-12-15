import { describe } from "vitest";
import { test } from "#components/usa-typography/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectReadingOrder } from "#support/reading-order.mjs";
import {
  fontsBlockCount,
  fontsBlocks,
  spacingBlockCount,
  spacingBlocks,
} from "#components/usa-typography/fixture.mjs";

/**
 * The headings, paragraphs, top-level lists and table of the single column
 * examples.
 */
const flowBlocks =
  "#typography-example :is(h1, h2, h3, h4, h5, h6, p, ul:not(li *), ol:not(li *), table)";

describe("spacing variant", () => {
  /**
   * Scenario: the type spacing grid at 1280px, where its first two rows hold
   * two columns each.
   * Expected: visual lines, read top to bottom and left to right, list the
   * columns and sections in DOM order.
   */
  test("[TY-O01] Columns and sections are shown in reading order at 1280px, two columns to a row", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("spacing");
    await expectReadingOrder(page.locator(spacingBlocks), {
      count: spacingBlockCount,
      lines: [2, 2, 1, 1, 1, 1],
    });
  });

  test("[TY-O01] Columns and sections are shown in reading order at 320px, where the columns stack", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("spacing");
    await expectReadingOrder(page.locator(spacingBlocks), {
      count: spacingBlockCount,
      lines: [1, 1, 1, 1, 1, 1, 1, 1],
    });
  });
});

describe("fonts variant", () => {
  /**
   * Scenario: the fonts example at 1280px, where each typeface's description
   * and specimen columns sit side by side under its heading.
   * Expected: visual lines, read top to bottom and left to right, list each
   * heading and its two columns in DOM order.
   */
  test("[TY-O01] Headings and columns are shown in reading order at 1280px, two columns to a row", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("fonts");
    await expectReadingOrder(page.locator(fontsBlocks), {
      count: fontsBlockCount,
      lines: [1, 2, 1, 2],
    });
  });

  test("[TY-O01] Headings and columns are shown in reading order at 320px, where the columns stack", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("fonts");
    await expectReadingOrder(page.locator(fontsBlocks), {
      count: fontsBlockCount,
      lines: [1, 1, 1, 1, 1, 1],
    });
  });
});

describe("default variant", () => {
  /**
   * Scenario: the type setting example at 1280px, one block to a line.
   * Expected: the preview labels, headings, paragraphs, lists and table are
   * shown top to bottom in DOM order.
   */
  test("[TY-O01] Headings, paragraphs, lists and the table are shown in reading order", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("default");
    await expectReadingOrder(page.locator(flowBlocks), {
      count: 17,
      lines: Array(17).fill(1),
    });
  });
});

describe("headings variant", () => {
  test("[TY-O01] Headings, paragraphs, lists and the table are shown in reading order", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("headings");
    await expectReadingOrder(page.locator(flowBlocks), {
      count: 14,
      lines: Array(14).fill(1),
    });
  });
});

describe("consumer display example", () => {
  test("[TY-O01] The heading, paragraphs and list are shown in reading order", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("display");
    await expectReadingOrder(page.locator(flowBlocks), {
      count: 5,
      lines: [1, 1, 1, 1, 1],
    });
  });
});
