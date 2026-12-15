import { describe } from "vitest";
import { test } from "#components/usa-icon/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectStoryTextFits } from "#components/usa-icon/fit.mjs";

/** Opens `variant` at `viewport`, with the text spacing style sheet when `spacing`. */
async function openStory(page, openIcon, variant, viewport, spacing = false) {
  await page.setViewportSize(viewport);
  await openIcon(variant);
  if (spacing) await page.addStyleTag({ content: textSpacingCss("*") });
}

describe("default variant", () => {
  /**
   * Scenario: the gallery at 320px.
   * Expected: the filter label, the count and every icon name are unclipped,
   * not overlapping and inside their tiles and the viewport, and the page
   * does not scroll horizontally.
   */
  test(
    "[IC-R01] Text fits at 320px",
    { tags: ["IC-LONG-TILE-NAME-OVERFLOW"] },
    async ({ page, openIcon }) => {
      await openStory(page, openIcon, "default", narrowViewport);
      await expectStoryTextFits(page, "default");
    },
  );

  /**
   * Scenario: increased line, paragraph, letter and word spacing on the
   * gallery at 1280px.
   * Expected: the filter label, the count and every icon name are unclipped,
   * not overlapping and inside their tiles and the viewport.
   */
  test(
    "[IC-R02] Text spacing keeps text readable",
    { tags: ["IC-TILE-NAME-OVERFLOW"] },
    async ({ page, openIcon }) => {
      await openStory(page, openIcon, "default", desktopContext.viewport, true);
      await expectStoryTextFits(page, "default");
    },
  );
});

describe("sizes variant", () => {
  /**
   * Scenario: the sizes story's paragraphs and table at 320px.
   * Expected: every paragraph, the caption and every header and code cell
   * are painted, unclipped, not overlapping, inside the viewport and
   * reachable without horizontal scrolling.
   */
  test(
    "[IC-R01] Text fits at 320px",
    { tags: ["IC-SIZES-TABLE-CLIPPED"] },
    async ({ page, openIcon }) => {
      await openStory(page, openIcon, "sizes", narrowViewport);
      await expectStoryTextFits(page, "sizes");
    },
  );

  test("[IC-R02] Text spacing keeps text readable", async ({
    page,
    openIcon,
  }) => {
    await openStory(page, openIcon, "sizes", desktopContext.viewport, true);
    await expectStoryTextFits(page, "sizes");
  });
});
