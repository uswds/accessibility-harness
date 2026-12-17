import { describe } from "vitest";
import { test } from "#components/usa-tag/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectLongTagWraps,
  expectTagFits,
  expectWrappedTextUncovered,
} from "#components/usa-tag/fit.mjs";

/**
 * Opens the long tag of `variant` at 320px, optionally with the text spacing
 * style sheet applied.
 */
async function openLongTag(page, openTag, variant, { spacing = false } = {}) {
  await page.setViewportSize(narrowViewport);
  await openTag(variant, { long: "1" });
  if (spacing) await page.addStyleTag({ content: textSpacingCss() });
}

describe("default variant", () => {
  /**
   * Scenario: 320px, the story's title with more words.
   * Expected: the tag wraps onto several lines, its text stays inside its
   * background and the viewport, and nothing scrolls horizontally.
   */
  test("[TG-R01] A long tag wraps inside the viewport at 320px", async ({
    page,
    openTag,
  }) => {
    await openLongTag(page, openTag, "default");
    await expectLongTagWraps(page);
  });

  /**
   * Scenario: the specified line, letter and word spacing on the story's
   * tag at 1280px.
   * Expected: the tag text is not clipped and stays inside its background.
   */
  test("[TG-R02] Text spacing keeps the tag text readable inside its background", async ({
    page,
    openTag,
  }) => {
    await openTag();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTagFits(page);
  });

  /**
   * Scenario: the specified spacing on the long tag at 320px. The taller
   * lines leave a gap between the line backgrounds.
   * Expected: the tag wraps inside its background and the viewport, nothing
   * scrolls horizontally, and no line's background covers the text above.
   */
  test("[TG-R02] Text spacing keeps a long tag readable and wrapping at 320px", async ({
    page,
    openTag,
  }) => {
    await openLongTag(page, openTag, "default", { spacing: true });
    await expectLongTagWraps(page);
    await expectWrappedTextUncovered(page);
  });

  /**
   * Scenario: the long tag at 320px, whose commas, semicolon, parentheses, Q
   * and Ç reach below the baseline.
   * Expected: each line's background leaves the text of the line above
   * uncovered, so every character keeps its shape.
   */
  test(
    "[TG-R03] Each line of a long tag leaves the text above it uncovered at 320px",
    { tags: ["TG-WRAPPED-TEXT-GLYPH"] },
    async ({ page, openTag }) => {
      await openLongTag(page, openTag, "default");
      await expectWrappedTextUncovered(page);
    },
  );
});

describe("big variant", () => {
  test("[TG-R01] A long tag wraps inside the viewport at 320px", async ({
    page,
    openTag,
  }) => {
    await openLongTag(page, openTag, "big");
    await expectLongTagWraps(page);
  });

  test("[TG-R02] Text spacing keeps the tag text readable inside its background", async ({
    page,
    openTag,
  }) => {
    await openTag("big");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectTagFits(page);
  });

  test("[TG-R02] Text spacing keeps a long tag readable and wrapping at 320px", async ({
    page,
    openTag,
  }) => {
    await openLongTag(page, openTag, "big", { spacing: true });
    await expectLongTagWraps(page);
    await expectWrappedTextUncovered(page);
  });

  /**
   * Scenario: the long big tag at 320px, whose commas, semicolon,
   * parentheses, Q and Ç reach below the baseline.
   * Expected: each line's background leaves the text of the line above
   * uncovered, so every character keeps its shape.
   */
  test(
    "[TG-R03] Each line of a long tag leaves the text above it uncovered at 320px",
    { tags: ["TG-WRAPPED-TEXT-GLYPH"] },
    async ({ page, openTag }) => {
      await openLongTag(page, openTag, "big");
      await expectWrappedTextUncovered(page);
    },
  );
});
