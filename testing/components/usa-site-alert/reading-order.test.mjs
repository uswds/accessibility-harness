import { describe } from "vitest";
import { test, expect } from "#components/usa-site-alert/browser.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import {
  alerts,
  textBlocks,
  viewports,
} from "#components/usa-site-alert/site-alert.mjs";

/**
 * Scenario: at 1280px and at 320px, measure the box of each block of text in
 * the site alert in the order it is read, then the page heading that follows
 * the site alert.
 * Expected: each block sits entirely below the one read before it, and the
 * page content starts below the site alert.
 */
async function expectBlocksShownInReadingOrder(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await page
      .locator(`${textBlocks}, main h1`)
      .evaluateAll((elements) =>
        elements.map((block) => block.getBoundingClientRect().toJSON()),
      );
    expect(boxes, "Blocks").toHaveLength(alerts[variant].blocks.length + 1);
    expectFlowOrder(boxes, {
      description: `Blocks at ${viewport.width}px`,
      stacked: true,
    });
  }
}

describe("default variant", () => {
  test("[SA-O01] The heading, message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("default");
    await expectBlocksShownInReadingOrder(page, "default");
  });
});

describe("info variant", () => {
  test("[SA-O01] The heading, message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("info");
    await expectBlocksShownInReadingOrder(page, "info");
  });
});

describe("emergency variant", () => {
  test("[SA-O01] The heading, message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency");
    await expectBlocksShownInReadingOrder(page, "emergency");
  });
});

describe("emergency-list variant", () => {
  test("[SA-O01] The heading, message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-list");
    await expectBlocksShownInReadingOrder(page, "emergency-list");
  });
});

describe("emergency-no-header variant", () => {
  test("[SA-O01] The message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-header");
    await expectBlocksShownInReadingOrder(page, "emergency-no-header");
  });
});

describe("emergency-no-icon variant", () => {
  test("[SA-O01] The message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-no-icon");
    await expectBlocksShownInReadingOrder(page, "emergency-no-icon");
  });
});

describe("emergency-slim variant", () => {
  test("[SA-O01] The message and page content are shown in reading order at 1280px and 320px", async ({
    page,
    openSiteAlert,
  }) => {
    await openSiteAlert("emergency-slim");
    await expectBlocksShownInReadingOrder(page, "emergency-slim");
  });
});
