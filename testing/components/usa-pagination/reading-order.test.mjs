import { describe } from "vitest";
import { test, expect } from "#components/usa-pagination/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import { navs, shownItems } from "#components/usa-pagination/pagination.mjs";

const viewports = [desktopContext.viewport, narrowViewport];

/**
 * Scenario: at 1280px and at 320px, measure the box of each item each
 * pagination shows, overflow items included, in the order the items are
 * read.
 * Expected: each item sits entirely right of the one read before it, or
 * below it, so the pages read in the order they are shown. Boxes, not
 * labels, are compared, since overflow items repeat their label.
 */
async function expectItemsShownInReadingOrder(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const shown = await shownItems(page, variant);
    const lists = await page
      .locator(navs)
      .evaluateAll((elements) =>
        elements.map((nav) =>
          [...nav.querySelectorAll(".usa-pagination__item")]
            .filter((item) => item.getClientRects().length > 0)
            .map((item) => item.getBoundingClientRect().toJSON()),
        ),
      );
    for (const [index, boxes] of lists.entries()) {
      expect(boxes, `Shown items in navigation ${index + 1}`).toHaveLength(
        shown.filter(({ nav }) => nav === index).length,
      );
      expectFlowOrder(boxes, {
        description: `Navigation ${index + 1} at ${viewport.width}px`,
      });
    }
  }
}

describe("default variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("default");
    await expectItemsShownInReadingOrder(page, "default");
  });
});

describe("unbounded variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("unbounded");
    await expectItemsShownInReadingOrder(page, "unbounded");
  });
});

describe("buttons variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("buttons");
    await expectItemsShownInReadingOrder(page, "buttons");
  });
});

describe("spanish variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish");
    await expectItemsShownInReadingOrder(page, "spanish");
  });
});

describe("spanish-unbounded variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("spanish-unbounded");
    await expectItemsShownInReadingOrder(page, "spanish-unbounded");
  });
});

describe("test variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test");
    await expectItemsShownInReadingOrder(page, "test");
  });
});

describe("test-elements variant", () => {
  test("[PG-O01] Items are shown in reading order at 1280px and 320px", async ({
    page,
    openPagination,
  }) => {
    await openPagination("test-elements");
    await expectItemsShownInReadingOrder(page, "test-elements");
  });
});
