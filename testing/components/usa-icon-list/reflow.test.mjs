import { describe } from "vitest";
import { test } from "#components/usa-icon-list/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectIconsBesideText,
  expectItemsFit,
  expectTitlesClearOfParagraphs,
} from "#components/usa-icon-list/fit.mjs";

/**
 * Every item's text wraps inside the viewport without clipping or overlap,
 * and its icon stays beside the text, centered on the first line.
 */
async function expectItemsReflow(page, count) {
  await expectItemsFit(page, count);
  await expectIconsBesideText(page, count);
}

for (const variant of ["default", "custom-size"]) {
  describe(`${variant} variant`, () => {
    test("[IL-R01] Items wrap with each icon beside its first line at 320px", async ({
      page,
      openIconList,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openIconList(variant);
      await expectItemsReflow(page, 3);
    });

    test("[IL-R02] Text spacing keeps every item readable with its icon beside it at 320px", async ({
      page,
      openIconList,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openIconList(variant);
      await page.addStyleTag({ content: textSpacingCss() });
      await expectItemsReflow(page, 3);
    });
  });
}

for (const variant of ["custom-rich", "rich"]) {
  describe(`${variant} variant`, () => {
    test("[IL-R01] Items wrap with each icon beside its first line at 320px", async ({
      page,
      openIconList,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openIconList(variant);
      await expectItemsReflow(page, 3);
    });

    test("[IL-R02] Text spacing keeps every item readable with its icon beside it at 320px", async ({
      page,
      openIconList,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openIconList(variant);
      await page.addStyleTag({ content: textSpacingCss() });
      await expectItemsReflow(page, 3);
      await expectTitlesClearOfParagraphs(page);
    });
  });
}

describe("simple variant", () => {
  test("[IL-R01] Items wrap with each icon beside its first line at 320px", async ({
    page,
    openIconList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openIconList("simple");
    await expectItemsReflow(page, 4);
  });

  test("[IL-R02] Text spacing keeps every item readable with its icon beside it at 320px", async ({
    page,
    openIconList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openIconList("simple");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectItemsReflow(page, 4);
  });
});
