import { describe } from "vitest";
import { test, expect } from "#components/usa-icon-list/browser.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";

/**
 * There are `count` items, and each is shown entirely below the item before
 * it, so the reading order matches the order the items are shown in.
 */
async function expectItemsInShownOrder(page, count) {
  const boxes = await page
    .locator(".usa-icon-list__item")
    .evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().toJSON()),
    );
  expect(boxes.length, "Item count").toBe(count);
  expectFlowOrder(boxes, { description: "Icon list", stacked: true });
}

/**
 * Scenario: the 1280px desktop layout, then the 320px layout.
 * Expected: at both widths DOM order, which screen readers follow, matches
 * the visual order.
 */
async function expectOrderAtBothWidths(page, openIconList, variant, count) {
  await openIconList(variant);
  await expectItemsInShownOrder(page, count);
  await page.setViewportSize(narrowViewport);
  await expectItemsInShownOrder(page, count);
}

/**
 * Each of the three items shows its title, then its paragraph entirely below
 * it.
 */
async function expectTitlesAboveParagraphs(page) {
  const items = await page
    .locator(".usa-icon-list__content")
    .evaluateAll((contents) =>
      contents.map((content) =>
        [".usa-icon-list__title", "p"].map((selector) =>
          content.querySelector(selector).getBoundingClientRect().toJSON(),
        ),
      ),
    );
  expect(items.length, "Item count").toBe(3);
  for (const [index, boxes] of items.entries())
    expectFlowOrder(boxes, {
      description: `Item ${index + 1} title and paragraph`,
      stacked: true,
    });
}

describe("default variant", () => {
  test("[IL-O01] Items read in the order they are shown at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await expectOrderAtBothWidths(page, openIconList, "default", 3);
  });
});

describe("custom-rich variant", () => {
  test("[IL-O01] Items read in the order they are shown at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await expectOrderAtBothWidths(page, openIconList, "custom-rich", 3);
  });

  test("[IL-O02] Each title is shown above its paragraph at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await openIconList("custom-rich");
    await expectTitlesAboveParagraphs(page);
    await page.setViewportSize(narrowViewport);
    await expectTitlesAboveParagraphs(page);
  });
});

describe("custom-size variant", () => {
  test("[IL-O01] Items read in the order they are shown at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await expectOrderAtBothWidths(page, openIconList, "custom-size", 3);
  });
});

describe("rich variant", () => {
  test("[IL-O01] Items read in the order they are shown at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await expectOrderAtBothWidths(page, openIconList, "rich", 3);
  });

  test("[IL-O02] Each title is shown above its paragraph at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await openIconList("rich");
    await expectTitlesAboveParagraphs(page);
    await page.setViewportSize(narrowViewport);
    await expectTitlesAboveParagraphs(page);
  });
});

describe("simple variant", () => {
  test("[IL-O01] Items read in the order they are shown at 1280px and 320px", async ({
    page,
    openIconList,
  }) => {
    await expectOrderAtBothWidths(page, openIconList, "simple", 4);
  });
});
