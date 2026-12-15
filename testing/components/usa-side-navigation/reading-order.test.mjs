import { describe } from "vitest";
import { test, expect } from "#components/usa-side-navigation/browser.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import { expectLevelsIndented } from "#components/usa-side-navigation/fit.mjs";
import { layouts, links } from "#components/usa-side-navigation/sidenav.mjs";
import { viewports } from "#components/usa-side-navigation/assertions.mjs";

/**
 * Scenario: at 1280px and at 320px, measure the box of each link in the
 * order the links are read.
 * Expected: each link sits entirely below the one read before it, nested
 * links right under their parent. Boxes, not labels, are compared, since the
 * stories repeat labels.
 */
async function expectLinksShownInReadingOrder(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await page
      .locator(links)
      .evaluateAll((elements) =>
        elements.map((link) => link.getBoundingClientRect().toJSON()),
      );
    expect(boxes, "Links").toHaveLength(layouts[variant].length);
    expectFlowOrder(boxes, {
      description: `Links at ${viewport.width}px`,
      stacked: true,
    });
  }
}

/**
 * Scenario: at 1280px and at 320px, measure where each link's text starts.
 * Expected: links of one level start at the same place, and each deeper
 * level starts further right than the level above, so the indents show the
 * nesting the lists expose.
 */
async function expectLevelsIndentedInBothLayouts(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectLevelsIndented(page, variant, `at ${viewport.width}px`);
  }
}

describe("default variant", () => {
  test("[SN-O01] Links are shown one per line in reading order at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("default");
    await expectLinksShownInReadingOrder(page, "default");
  });
});

describe("one-level variant", () => {
  test("[SN-O01] Links are shown one per line in reading order at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("one-level");
    await expectLinksShownInReadingOrder(page, "one-level");
  });
});

describe("two-levels variant", () => {
  test("[SN-O01] Links are shown one per line in reading order at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectLinksShownInReadingOrder(page, "two-levels");
  });

  test("[SN-O02] Each nested level is indented further than its parent at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectLevelsIndentedInBothLayouts(page, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-O01] Links are shown one per line in reading order at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectLinksShownInReadingOrder(page, "three-levels");
  });

  test("[SN-O02] Each nested level is indented further than its parent at 1280px and 320px", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectLevelsIndentedInBothLayouts(page, "three-levels");
  });
});
