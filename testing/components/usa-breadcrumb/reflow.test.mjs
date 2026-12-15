import { describe } from "vitest";
import { test, expect } from "#components/usa-breadcrumb/browser.mjs";
import { openRightToLeft } from "#support/forms.mjs";
import { nextFrames } from "#support/isolation.mjs";
import {
  expectInsideViewport,
  narrowViewport,
  textSpacingCss,
} from "#support/layout.mjs";
import {
  expectCollapsedTrailFits,
  expectFullTrailFits,
  lengthenLabels,
} from "#components/usa-breadcrumb/fit.mjs";
import {
  fullViewport,
  parentLink,
  tabThroughTrail,
  wrapViewport,
} from "#components/usa-breadcrumb/breadcrumb.mjs";

/**
 * USWDS hides horizontal overflow on body, so a user cannot scroll the page
 * horizontally; only moving focus can. The page heading and the parent link
 * are what the reader sees of the page around the trail.
 * Scenario: at 320px, where the trail collapses, Tab from the sentinel
 * before the breadcrumb until focus leaves it, then measure the parent link.
 * Expected: no Tab scrolls the page horizontally, the page heading and the
 * parent link stay inside the viewport at every stop, and the parent link's
 * text is painted and unclipped on a page no wider than the viewport.
 */
async function expectCollapsedTrailReflows(page) {
  await page.setViewportSize(narrowViewport);
  await tabThroughTrail(
    page,
    async (index) => {
      await nextFrames(page);
      expect(
        await page.evaluate(() => window.scrollX),
        `Focusing link ${index + 1} must not scroll the page horizontally`,
      ).toBe(0);
      await expectInsideViewport(page, {
        selector: `main h1, ${parentLink}`,
        count: 2,
      });
    },
    { unfocusedShots: false },
  );
  await expectCollapsedTrailFits(page);
}

/**
 * Scenario: at 320px, where the trail collapses, measure the parent link.
 * Expected: the parent link and its text stay inside the viewport, painted
 * and unclipped, and nothing scrolls horizontally.
 */
async function expectCollapsedTrailFitsNarrow(page) {
  await page.setViewportSize(narrowViewport);
  await expectCollapsedTrailFits(page);
}

/**
 * Scenario: lengthen every label and the current page to several lines,
 * then measure the whole trail at 480px and the parent link at 320px.
 * Expected: every crumb wraps inside its item and the viewport without
 * clipping or overlap, and nothing scrolls horizontally.
 */
async function expectLongLabelsReflow(page) {
  await lengthenLabels(page);
  await page.setViewportSize(wrapViewport);
  await expectFullTrailFits(page);
  await expectCollapsedTrailFitsNarrow(page);
}

/**
 * Scenario: at 1280px and at 480px, where the whole trail shows, measure
 * every crumb, the current page included.
 * Expected: each crumb's whole text is painted inside its item and the
 * viewport, unclipped and without overlap, and nothing scrolls
 * horizontally.
 */
async function expectWholeLabelsShown(page) {
  for (const viewport of [fullViewport, wrapViewport]) {
    await page.setViewportSize(viewport);
    await expectFullTrailFits(page);
  }
}

/**
 * Scenario: apply the WCAG line, letter, word and paragraph spacing to the
 * page, then measure the whole trail at 1280px and at 480px and the parent
 * link at 320px.
 * Expected: crumb text stays inside its item and the viewport without
 * clipping or overlap at each width.
 */
async function expectTextSpacingKeepsCrumbsReadable(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectWholeLabelsShown(page);
  await expectCollapsedTrailFitsNarrow(page);
}

describe("default variant", () => {
  test("[BC-R01] The trail collapses to the parent link and Tab never scrolls the page horizontally at 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectCollapsedTrailReflows(page);
  });

  test("[BC-R02] Long labels wrap inside the viewport at 480px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectLongLabelsReflow(page);
  });

  test("[BC-R03] Text spacing keeps every crumb readable at 1280px, 480px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("default");
    await expectTextSpacingKeepsCrumbsReadable(page);
  });
});

describe("truncate variant", () => {
  test("[BC-R01] The trail collapses to the parent link and Tab never scrolls the page horizontally at 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("truncate");
    await expectCollapsedTrailReflows(page);
  });

  /**
   * The truncate list keeps the trail on one line on the 608px test page and
   * hides what does not fit, so it cuts off the current page and, at 480px,
   * the third link.
   * Scenario: apply the WCAG text spacing to the truncate trail, then measure
   * it at 1280px, 480px and 320px.
   * Expected: each crumb's whole text is painted inside its item and the
   * viewport, unclipped and without overlap, at each width.
   */
  test(
    "[BC-R03] Text spacing keeps every crumb readable at 1280px, 480px and 320px",
    { tags: ["BC-TRUNCATE-CURRENT-PAGE-CUT"] },
    async ({ page, openBreadcrumb }) => {
      await openBreadcrumb("truncate");
      await expectTextSpacingKeepsCrumbsReadable(page);
    },
  );
});

describe("metadata integration", () => {
  test("[BC-R01] The trail collapses to the parent link and Tab never scrolls the page horizontally at 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectCollapsedTrailReflows(page);
  });

  test("[BC-R02] Long labels wrap inside the viewport at 480px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectLongLabelsReflow(page);
  });

  test("[BC-R03] Text spacing keeps every crumb readable at 1280px, 480px and 320px", async ({
    page,
    openBreadcrumb,
  }) => {
    await openBreadcrumb("metadata");
    await expectTextSpacingKeepsCrumbsReadable(page);
  });
});

/**
 * A consumer page set right to left with dir="rtl" on the root element, the
 * shipped markup and styles unchanged.
 */
describe("right-to-left default variant", () => {
  /**
   * The collapsed crumbs sit 999em off the left edge, past the start of a
   * right-to-left page's scroll range. A user cannot scroll there, because
   * USWDS hides horizontal overflow on body, but focus on a hidden crumb
   * scrolls the page to it.
   * Scenario: at 320px on a right-to-left page, Tab from the sentinel before
   * the breadcrumb until focus leaves it, then measure the parent link.
   * Expected: no Tab scrolls the page horizontally, the page heading and the
   * parent link stay inside the viewport at every stop, and the parent
   * link's text is painted and unclipped.
   */
  test(
    "[BC-R01-rtl] The trail collapses to the parent link and Tab never scrolls the page horizontally at 320px",
    { tags: ["BC-RTL-OFFSCREEN-LINK"] },
    async ({ page, openBreadcrumb }) => {
      await openRightToLeft(page, openBreadcrumb, "default", {
        viewport: narrowViewport,
      });
      await expectCollapsedTrailReflows(page);
    },
  );
});
