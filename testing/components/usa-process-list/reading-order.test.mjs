import { describe } from "vitest";
import { test, expect } from "#components/usa-process-list/browser.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";
import { stepCircles } from "#components/usa-process-list/fit.mjs";

/**
 * The steps stack top to bottom in DOM order, and within and across them each
 * number circle, then the title, description and any nested list of its step,
 * is shown right of or below the box before it, so the reading order matches
 * the order they are shown in.
 */
async function expectStepsShownInReadingOrder(page) {
  const circles = await stepCircles(page);
  const steps = await page
    .locator(".usa-process-list > li")
    .evaluateAll((items) =>
      items.map((item) => ({
        box: item.getBoundingClientRect().toJSON(),
        parts: [...item.children].map((child) =>
          child.getBoundingClientRect().toJSON(),
        ),
      })),
    );
  expect(steps.length, "Step count").toBe(3);
  expectFlowOrder(
    steps.map(({ box }) => box),
    { description: "Steps", stacked: true },
  );
  expectFlowOrder(
    steps.flatMap(({ parts }, index) => {
      const { left, top, width, height } = circles[index];
      return [{ x: left, y: top, width, height }, ...parts];
    }),
    { description: "Numbers and step content" },
  );
}

describe("default variant", () => {
  /**
   * Scenario: the 1280px desktop layout.
   * Expected: DOM order, which screen readers follow, matches the visual
   * order of the numbers, titles, descriptions and nested list.
   */
  test("[PL-O01] Numbers and step content read in the order they are shown at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("default");
    await expectStepsShownInReadingOrder(page);
  });

  test("[PL-O01] Numbers and step content read in the order they are shown at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("default");
    await expectStepsShownInReadingOrder(page);
  });
});

describe("custom-sizing variant", () => {
  test("[PL-O01] Numbers and step content read in the order they are shown at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("custom-sizing");
    await expectStepsShownInReadingOrder(page);
  });

  test("[PL-O01] Numbers and step content read in the order they are shown at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("custom-sizing");
    await expectStepsShownInReadingOrder(page);
  });
});

describe("no-text variant", () => {
  test("[PL-O01] Numbers and step titles read in the order they are shown at 1280px", async ({
    page,
    openProcessList,
  }) => {
    await openProcessList("no-text");
    await expectStepsShownInReadingOrder(page);
  });

  test("[PL-O01] Numbers and step titles read in the order they are shown at 320px", async ({
    page,
    openProcessList,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openProcessList("no-text");
    await expectStepsShownInReadingOrder(page);
  });
});
