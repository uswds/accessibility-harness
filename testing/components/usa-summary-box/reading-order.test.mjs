import { describe } from "vitest";
import { test, expect } from "#components/usa-summary-box/browser.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import {
  labels,
  links,
  viewports,
} from "#components/usa-summary-box/summary-box.mjs";

/** The box of each element at `selector`, in DOM order. */
const boxesOf = (page, selector) =>
  page
    .locator(selector)
    .evaluateAll((elements) =>
      elements.map((element) => element.getBoundingClientRect().toJSON()),
    );

/**
 * Scenario: at 1280px and at 320px, measure the box of the heading and of
 * each list item in the order they are read.
 * Expected: each sits entirely below the one read before it.
 */
async function expectBlocksShownInReadingOrder(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await boxesOf(
      page,
      ".usa-summary-box__heading, .usa-summary-box li",
    );
    expect(boxes, "Heading and items").toHaveLength(5);
    expectFlowOrder(boxes, {
      description: `Summary box at ${viewport.width}px`,
      stacked: true,
    });
  }
}

/**
 * Scenario: at 1280px and at 320px, measure the box of each link in the order
 * the links are read.
 * Expected: each link sits to the right of or below the one read before it,
 * so the two links in one sentence are shown in the order they are read.
 */
async function expectLinksShownInReadingOrder(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await boxesOf(page, links);
    expect(boxes, "Links").toHaveLength(labels.length);
    expectFlowOrder(boxes, { description: `Links at ${viewport.width}px` });
  }
}

describe("default variant", () => {
  test("[SB-O01] The heading and items are shown top to bottom in reading order at 1280px and 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectBlocksShownInReadingOrder(page);
  });

  test("[SB-O02] Links are shown in reading order at 1280px and 320px", async ({
    page,
    openSummaryBox,
  }) => {
    await openSummaryBox("default");
    await expectLinksShownInReadingOrder(page);
  });
});
