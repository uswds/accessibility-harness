import { describe } from "vitest";
import { test, expect } from "#components/usa-in-page-navigation/browser.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import {
  linkLabels,
  navLinks,
  titleHeading,
} from "#components/usa-in-page-navigation/navigation.mjs";

const example = (page) => page.locator("#in-page-navigation-example");

/**
 * Scenario: read the accessibility tree of the example in order.
 * Expected: the navigation landmark, its title and its links come first, the
 * links in the order the page shows them, and then each section heading in
 * the same order as its link. The variant's labels are all different, so the
 * first occurrence of each is the one the order describes.
 */
async function expectLinksThenSectionsInOrder(page, variant) {
  const labels = linkLabels[variant];
  expect(new Set(labels).size, "Distinct link labels").toBe(labels.length);
  await expectAriaOrder(example(page), [
    'navigation "On this page"',
    'heading "On this page"',
    ...labels.map((label) => `link "${label}"`),
    ...labels.map((label) => `heading "${label}"`),
  ]);
}

/**
 * Scenario: read the shown position of the title and each link.
 * Expected: each is shown entirely below the one before it in the document,
 * so the stacked list reads top to bottom in document order.
 */
async function expectNavigationStacksInOrder(page, variant) {
  const items = [titleHeading(page), ...(await navLinks(page).all())];
  expect(items.length, "Title and links").toBe(linkLabels[variant].length + 1);
  const boxes = [];
  for (const item of items) {
    const box = await item.boundingBox();
    expect(box, "Each navigation item must be rendered").not.toBeNull();
    boxes.push(box);
  }
  expectFlowOrder(boxes, { description: "Navigation", stacked: true });
}

describe("default variant", () => {
  test("[IP-O01] The title and links read before the sections in the same order", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectLinksThenSectionsInOrder(page, "default");
  });

  test("[IP-O02] The title and links are shown top to bottom in document order", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation();
    await expectNavigationStacksInOrder(page, "default");
  });
});

describe("custom header selector variant", () => {
  test("[IP-O01] The title and links read before the sections in the same order", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("custom-header-selector");
    await expectLinksThenSectionsInOrder(page, "custom-header-selector");
  });
});

describe("nested headers variant", () => {
  test("[IP-O02] The title and links are shown top to bottom in document order", async ({
    page,
    openInPageNavigation,
  }) => {
    await openInPageNavigation("nested-headers");
    await expectNavigationStacksInOrder(page, "nested-headers");
  });
});
