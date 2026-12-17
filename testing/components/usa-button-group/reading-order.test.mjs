import { describe } from "vitest";
import { test, expect } from "#components/usa-button-group/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectFlowOrder } from "#support/reading-order.mjs";

/**
 * Inside every group, nested ones included, each item is shown right of or
 * below the item before it, and each top-level group sits below the one
 * before it, so the order on screen matches DOM order, the order assistive
 * technology reads.
 */
async function expectReadingOrderMatchesLayout(page) {
  await fontsSettled(page);
  const groups = await page
    .locator(".usa-button-group")
    .evaluateAll((lists) => {
      const box = (element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return { x, y, width, height };
      };
      return lists.map((list) => ({
        topLevel: !list.parentElement.closest(".usa-button-group"),
        box: box(list),
        items: [...list.children].map(box),
      }));
    });
  expect(groups.length, "Groups").toBeGreaterThan(0);
  for (const [index, { items }] of groups.entries()) {
    expect(items.length, `Group ${index + 1} items`).toBeGreaterThan(1);
    expectFlowOrder(items, { description: `Group ${index + 1}` });
  }
  expectFlowOrder(
    groups.filter(({ topLevel }) => topLevel).map(({ box }) => box),
    { description: "Top-level groups", stacked: true },
  );
}

describe("default variant", () => {
  test("[BG-O01] Controls are read in the order they are shown at 1280px", async ({
    page,
    openButtonGroup,
  }) => {
    await openButtonGroup("default");
    await expectReadingOrderMatchesLayout(page);
  });

  test("[BG-O01] Controls are read in the order they are shown when they stack at 320px", async ({
    page,
    openButtonGroup,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openButtonGroup("default");
    await expectReadingOrderMatchesLayout(page);
  });
});

for (const variant of ["segmented", "text-wrapping", "nested"]) {
  describe(`${variant} variant`, () => {
    test("[BG-O01] Controls are read in the order they are shown at 1280px", async ({
      page,
      openButtonGroup,
    }) => {
      await openButtonGroup(variant);
      await expectReadingOrderMatchesLayout(page);
    });

    test("[BG-O01] Controls are read in the order they are shown at 320px", async ({
      page,
      openButtonGroup,
    }) => {
      await page.setViewportSize(narrowViewport);
      await openButtonGroup(variant);
      await expectReadingOrderMatchesLayout(page);
    });
  });
}
