import { describe } from "vitest";
import { test, expect } from "#components/usa-alert/browser.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import { alerts, alertText, textCount } from "#components/usa-alert/alerts.mjs";
import { viewports } from "#components/usa-alert/assertions.mjs";
import { expectListLevelsIndented } from "#components/usa-alert/fit.mjs";

/**
 * The text blocks an example shows: on the Test page the paragraph holding
 * the issue link, above the alert, then each alert's heading, text and list.
 */
const shownText = `#alert-example > p, ${alertText}`;

/**
 * Scenario: at 1280px and at 320px, measure the box of each text block in
 * the order it is read: on the Test page the issue paragraph, then the
 * alert's heading, text and list.
 * Expected: each sits entirely below the one read before it, so the heading
 * is seen first, as it is read first, and each paragraph holding a link is
 * seen in the order Tab reaches its link.
 */
async function expectTextShownInReadingOrder(page, variant) {
  // Each link before the alert's own sits in a paragraph above the alert.
  const count = textCount(variant) + alerts[variant].links.length - 1;
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await page
      .locator(shownText)
      .evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().toJSON()),
      );
    expect(boxes, "Text blocks").toHaveLength(count);
    expectFlowOrder(boxes, {
      description: `Text at ${viewport.width}px`,
      stacked: true,
    });
  }
}

/**
 * Scenario: at 1280px and at 320px, measure where each list item's text
 * starts on the Test page.
 * Expected: items of one level start at the same place, and each deeper
 * level starts further right than the level above, so the indents show the
 * nesting the lists expose.
 */
async function expectListLevelsIndentedInBothLayouts(page) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await expectListLevelsIndented(page, `at ${viewport.width}px`);
  }
}

describe("emergency variant", () => {
  test("[AL-O01] The heading and then the text are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("emergency");
    await expectTextShownInReadingOrder(page, "emergency");
  });
});

describe("error variant", () => {
  test("[AL-O01] The heading and then the text are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("error");
    await expectTextShownInReadingOrder(page, "error");
  });
});

describe("info variant", () => {
  test("[AL-O01] The heading and then the text are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("info");
    await expectTextShownInReadingOrder(page, "info");
  });
});

describe("success variant", () => {
  test("[AL-O01] The heading and then the text are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("success");
    await expectTextShownInReadingOrder(page, "success");
  });
});

describe("warning variant", () => {
  test("[AL-O01] The heading and then the text are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("warning");
    await expectTextShownInReadingOrder(page, "warning");
  });
});

describe("test variant", () => {
  test("[AL-O01] The issue paragraph, text and list are shown in reading order at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectTextShownInReadingOrder(page, "test");
  });

  test("[AL-O02] Each nested list level is indented further than its parent at 1280px and 320px", async ({
    page,
    openAlert,
  }) => {
    await openAlert("test");
    await expectListLevelsIndentedInBothLayouts(page);
  });
});
