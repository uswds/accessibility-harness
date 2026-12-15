import { describe } from "vitest";
import { test } from "#components/usa-list/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectItemsFit,
  expectListsStacked,
  expectListMarkersBesideItems,
  lengthenItems,
} from "#components/usa-list/fit.mjs";

/**
 * The columns stack, the nine items wrap inside their lists and every bullet
 * and number stays beside its item.
 */
async function expectDefaultReflows(page) {
  await expectListsStacked(page);
  await expectItemsFit(page, 9);
  await expectListMarkersBesideItems(page);
}

describe("default variant", () => {
  /**
   * Scenario: 320px, every item lengthened to several lines.
   * Expected: the columns stack, items wrap without clipping or overlap,
   * markers stay visible beside their items and nothing scrolls horizontally.
   */
  test("[LS-R01] Long items wrap with their bullets and numbers visible at 320px", async ({
    page,
    openList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openList();
    await lengthenItems(page);
    await expectDefaultReflows(page);
  });

  /**
   * Scenario: the specified line, letter and word spacing on long items at
   * 320px.
   * Expected: items do not clip or overlap and every marker stays beside its
   * item.
   */
  test("[LS-R02] Text spacing keeps long items readable with their markers beside them at 320px", async ({
    page,
    openList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openList();
    await page.addStyleTag({ content: textSpacingCss() });
    await lengthenItems(page);
    await expectDefaultReflows(page);
  });

  test("[LS-R02] Text spacing keeps the three columns readable with their markers beside the items", async ({
    page,
    openList,
  }) => {
    await openList();
    await page.addStyleTag({ content: textSpacingCss() });
    await expectItemsFit(page, 9);
    await expectListMarkersBesideItems(page);
  });
});

describe("consumer nested example", () => {
  test("[LS-R01] Nested items wrap with their bullets and numbers visible at 320px", async ({
    page,
    openList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openList("nested");
    await lengthenItems(page);
    await expectItemsFit(page, 4);
    await expectListMarkersBesideItems(page);
  });

  test("[LS-R02] Text spacing keeps nested items readable with their markers beside them at 320px", async ({
    page,
    openList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openList("nested");
    await page.addStyleTag({ content: textSpacingCss() });
    await lengthenItems(page);
    await expectItemsFit(page, 4);
    await expectListMarkersBesideItems(page);
  });
});
