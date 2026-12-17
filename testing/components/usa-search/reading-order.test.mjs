import { describe } from "vitest";
import { test } from "#components/usa-search/browser.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import {
  example,
  field,
  layoutWidths,
  stories,
  submit,
  viewportAt,
} from "#components/usa-search/assertions.mjs";

/**
 * Scenario: at each layout width, compare the field's and the button's
 * rendered positions, then read the accessibility tree of the example.
 * Expected: the button is shown to the right of the field or below it, and
 * the tree reads the search box before the button.
 */
async function expectFieldReadsFirst(page, variant) {
  const { label } = stories[variant];
  for (const width of layoutWidths) {
    await page.setViewportSize(viewportAt(width));
    expectFlowOrder(
      [await field(page).boundingBox(), await submit(page).boundingBox()],
      { description: `Search at ${width}px` },
    );
  }
  await expectAriaOrder(example(page), [
    `searchbox "${label}"`,
    `button "${label}"`,
  ]);
}

for (const shownVariant of [
  "default",
  "big",
  "small",
  "lang-es",
  "big-lang-es",
  "small-lang-es",
]) {
  describe(`${shownVariant} variant`, () => {
    test("[SR-O01] The field reads before the button, which is shown after it", async ({
      page,
      openSearch,
    }) => {
      await openSearch(shownVariant);
      await expectFieldReadsFirst(page, shownVariant);
    });
  });
}
