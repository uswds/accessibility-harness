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

for (const shownVariant of ["default", "info", "emergency", "emergency-list"]) {
  describe(`${shownVariant} variant`, () => {
    test("[SA-O01] The heading, message and page content are shown in reading order at 1280px and 320px", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectBlocksShownInReadingOrder(page, shownVariant);
    });
  });
}

for (const shownVariant of [
  "emergency-no-header",
  "emergency-no-icon",
  "emergency-slim",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SA-O01] The message and page content are shown in reading order at 1280px and 320px", async ({
      page,
      openSiteAlert,
    }) => {
      await openSiteAlert(shownVariant);
      await expectBlocksShownInReadingOrder(page, shownVariant);
    });
  });
}
