import { describe } from "vitest";
import { test, expect } from "#components/usa-step-indicator/browser.mjs";
import { desktopContext } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import { examples, segments } from "#components/usa-step-indicator/steps.mjs";

const viewports = [desktopContext.viewport, narrowViewport];

const boxOf = (locator) =>
  locator.evaluate((element) => element.getBoundingClientRect().toJSON());

/** Sub-pixel rounding allowed where one box meets the next. */
const edgeTolerance = 1;

/**
 * Asserts that each of `boxes` (in reading order) sits entirely to the right
 * of the one before it and shares part of its vertical range, so the boxes
 * form one row read left to right. Every problem is reported, labelled with
 * `description`.
 */
function expectLeftToRight(boxes, description) {
  const problems = [];
  for (let index = 1; index < boxes.length; index += 1) {
    const previous = boxes[index - 1];
    const current = boxes[index];
    if (current.x < previous.x + previous.width - edgeTolerance)
      problems.push(
        `${description}: item ${index + 1} is not right of item ${index}`,
      );
    if (
      current.y >= previous.y + previous.height - edgeTolerance ||
      previous.y >= current.y + current.height - edgeTolerance
    )
      problems.push(
        `${description}: item ${index + 1} is not on the row of item ${index}`,
      );
  }
  expect(problems, `Problems: ${problems.join("; ")}`).toEqual([]);
}

/**
 * Scenario: at 1280px and at 320px, measure the box of each segment in the
 * order the segments are read.
 * Expected: each segment sits entirely to the right of the one read before
 * it, on the same row, so the bars, counters and labels run left to right in
 * step order.
 */
async function expectSegmentsShownInReadingOrder(page, variant) {
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    const boxes = await page
      .locator(segments)
      .evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().toJSON()),
      );
    expect(boxes, "Segments").toHaveLength(examples[variant].steps.length);
    expectLeftToRight(boxes, `Segments at ${viewport.width}px`);
  }
}

/**
 * Scenario: at 1280px and at 320px, measure the segment list, the heading,
 * the heading's step numbers and its step label, and read the accessibility
 * tree.
 * Expected: the heading is shown entirely below the segment list, and its
 * step numbers are shown before its label, the order in which the tree reads
 * the list, then the heading.
 */
async function expectHeadingShownAfterSegments(page) {
  const indicator = page.locator(".usa-step-indicator");
  await expectAriaOrder(indicator, ["- list:", "- heading"]);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    expectFlowOrder(
      [
        await boxOf(indicator.locator(".usa-step-indicator__segments")),
        await boxOf(indicator.locator(".usa-step-indicator__heading")),
      ],
      { description: `List and heading at ${viewport.width}px`, stacked: true },
    );
    expectFlowOrder(
      [
        await boxOf(indicator.locator(".usa-step-indicator__heading-counter")),
        await boxOf(indicator.locator(".usa-step-indicator__heading-text")),
      ],
      { description: `Heading parts at ${viewport.width}px` },
    );
  }
}

for (const shownVariant of [
  "default",
  "center-counters-sm",
  "center-counters",
  "center-no-labels",
  "center",
  "counters-sm",
  "counters",
  "no-labels",
  "short",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SI-O01] Segments are shown left to right in reading order at 1280px and 320px", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectSegmentsShownInReadingOrder(page, shownVariant);
    });

    test("[SI-O02] The heading is shown below the segments with its numbers first", async ({
      page,
      openStepIndicator,
    }) => {
      await openStepIndicator(shownVariant);
      await expectHeadingShownAfterSegments(page);
    });
  });
}
