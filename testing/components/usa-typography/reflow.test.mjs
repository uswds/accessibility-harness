import { describe } from "vitest";
import { test } from "#components/usa-typography/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectTableTextReachable,
  expectTextFits,
} from "#components/usa-typography/fit.mjs";

/** Increased line, paragraph, letter and word spacing on every example. */
const textSpacing = textSpacingCss("#typography-example");

describe("default variant", () => {
  /**
   * Scenario: the type setting example at 320px.
   * Expected: every heading, paragraph and list item outside the table is
   * painted, unclipped, not overlapping, inside the viewport and reachable
   * without horizontal scrolling.
   */
  test("[TY-R01] Heading, paragraph and list text fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("default");
    await expectTextFits(page, "default");
  });

  /**
   * Scenario: the type setting example at 320px. Its table sits straight in
   * the prose section with no scroll container, and body hides horizontal
   * overflow.
   * Expected: the caption, headers and cells show their text unclipped and
   * not overlapping, inside the viewport or in a scroll container inside it.
   */
  test(
    "[TY-R02] Table text is inside the viewport or a scroll container at 320px",
    { tags: ["TY-TABLE-CLIPPED"] },
    async ({ page, openTypography }) => {
      await page.setViewportSize(narrowViewport);
      await openTypography("default");
      await expectTableTextReachable(page);
    },
  );

  /**
   * Scenario: increased line, paragraph, letter and word spacing at 320px,
   * and at 1280px, where the table fits.
   * Expected: text outside the table, and at 1280px the caption, header and
   * cell text too, stays painted, unclipped, not overlapping and inside the
   * viewport.
   */
  test("[TY-R03] Text spacing keeps heading, paragraph and list text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("default");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "default");
  });

  test("[TY-R03] Text spacing keeps all text, the table included, readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("default");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "default", { table: true });
  });
});

describe("headings variant", () => {
  test("[TY-R01] Heading, paragraph and list text fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("headings");
    await expectTextFits(page, "headings");
  });

  /**
   * Scenario: the headings example at 320px, with the same table as the
   * type setting example.
   * Expected: the caption, headers and cells show their text inside the
   * viewport, or in a scroll container inside it.
   */
  test(
    "[TY-R02] Table text is inside the viewport or a scroll container at 320px",
    { tags: ["TY-TABLE-CLIPPED"] },
    async ({ page, openTypography }) => {
      await page.setViewportSize(narrowViewport);
      await openTypography("headings");
      await expectTableTextReachable(page);
    },
  );

  test("[TY-R03] Text spacing keeps heading, paragraph and list text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("headings");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "headings");
  });

  test("[TY-R03] Text spacing keeps all text, the table included, readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("headings");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "headings", { table: true });
  });
});

describe("line-length variant", () => {
  test("[TY-R01] The paragraph fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("line-length");
    await expectTextFits(page, "line-length");
  });

  test("[TY-R03] Text spacing keeps the paragraph readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("line-length");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "line-length");
  });

  test("[TY-R03] Text spacing keeps the paragraph readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("line-length");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "line-length");
  });
});

describe("spacing variant", () => {
  /**
   * Scenario: the type spacing grid at 320px, where its columns stack.
   * Expected: every heading, paragraph and list item is painted, unclipped,
   * not overlapping and inside the viewport.
   */
  test("[TY-R01] Column and section text fits at 320px, where the columns stack", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("spacing");
    await expectTextFits(page, "spacing");
  });

  test("[TY-R03] Text spacing keeps column and section text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("spacing");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "spacing");
  });

  test("[TY-R03] Text spacing keeps column and section text readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("spacing");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "spacing");
  });
});

describe("fonts variant", () => {
  /**
   * Scenario: the fonts example at 320px, where each typeface's description
   * and specimen columns stack.
   * Expected: every heading, paragraph and specimen Aa is painted, unclipped,
   * not overlapping and inside the viewport.
   */
  test("[TY-R01] Heading, description and specimen text fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("fonts");
    await expectTextFits(page, "fonts");
  });

  test("[TY-R03] Text spacing keeps heading, description and specimen text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("fonts");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "fonts");
  });

  test("[TY-R03] Text spacing keeps heading, description and specimen text readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("fonts");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "fonts");
  });
});

describe("consumer display example", () => {
  test("[TY-R01] Display, intro, paragraph and list text fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("display");
    await expectTextFits(page, "display");
  });

  test("[TY-R03] Text spacing keeps display, intro, paragraph and list text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("display");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "display");
  });

  test("[TY-R03] Text spacing keeps display, intro, paragraph and list text readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("display");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "display");
  });
});

describe("consumer dark background example", () => {
  test("[TY-R01] Paragraph, link and span text fits at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("dark-background");
    await expectTextFits(page, "dark-background");
  });

  test("[TY-R03] Text spacing keeps paragraph, link and span text readable at 320px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTypography("dark-background");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "dark-background");
  });

  test("[TY-R03] Text spacing keeps paragraph, link and span text readable at 1280px", async ({
    page,
    openTypography,
  }) => {
    await page.setViewportSize(desktopContext.viewport);
    await openTypography("dark-background");
    await page.addStyleTag({ content: textSpacing });
    await expectTextFits(page, "dark-background");
  });
});
