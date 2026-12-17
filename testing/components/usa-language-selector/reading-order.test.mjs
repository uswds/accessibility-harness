import { describe } from "vitest";
import { test, expect } from "#components/usa-language-selector/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { expectAriaOrder, expectFlowOrder } from "#support/reading-order.mjs";
import {
  example,
  expectListOpen,
  linkNames,
  linksFor,
  mobileViewport,
  toggle,
} from "#components/usa-language-selector/assertions.mjs";

/** Every rendered box of `locator`'s elements, in document order. */
async function boxesOf(locator) {
  const boxes = [];
  for (const element of await locator.all()) {
    const box = await element.boundingBox();
    expect(box, "Rendered box of each link").not.toBeNull();
    boxes.push(box);
  }
  return boxes;
}

/**
 * Scenario: open the list with a click, then compare document order with
 * the rendered position of the button and each link, and read the
 * accessibility tree of the example.
 * Expected: the list is shown below its button with each link below the one
 * before it, and the tree reads the button, then every link in that order.
 */
async function expectOpenListReadsInOrder(page) {
  const button = toggle(page);
  await button.click();
  await expectListOpen(button, true);
  await fontsSettled(page);
  const links = await linksFor(button);
  expect(await links.count(), "Links in the open list").toBe(linkNames.length);
  expectFlowOrder([await button.boundingBox(), ...(await boxesOf(links))], {
    description: "Language selector",
    stacked: true,
  });
  await expectAriaOrder(example(page), [
    'button "Languages"',
    ...linkNames.map((name) => `link "${name}"`),
  ]);
}

/**
 * Scenario: read the accessibility tree of the example with the list closed.
 * Expected: the tree holds one Languages button, the one shown, and none of
 * the links.
 */
async function expectClosedListUnread(page) {
  const tree = await example(page).ariaSnapshot();
  expect(
    tree.split('button "Languages"').length - 1,
    `Languages buttons in the tree\nTree: ${tree}`,
  ).toBe(1);
  for (const name of linkNames)
    expect(tree, `Closed list link ${name} in the tree`).not.toContain(
      `link "${name}"`,
    );
}

describe("three-or-more variant", () => {
  test("[LN-O01] The button and links read in the order they are shown", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("three-or-more");
    await expectOpenListReadsInOrder(page);
  });

  test("[LN-O02] The closed list stays out of the reading order", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("three-or-more");
    await expectClosedListUnread(page);
  });
});

describe("unstyled variant", () => {
  test("[LN-O01] The button and links read in the order they are shown", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("unstyled");
    await expectOpenListReadsInOrder(page);
  });

  test("[LN-O02] The closed list stays out of the reading order", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("unstyled");
    await expectClosedListUnread(page);
  });
});

describe("in-header variant", () => {
  test("[LN-O01] The button and links read in the order they are shown", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("in-header");
    await expectOpenListReadsInOrder(page);
  });

  test("[LN-O01-mobile] The mobile button and links read in the order they are shown", async ({
    page,
    openLanguageSelector,
  }) => {
    await page.setViewportSize(mobileViewport);
    await openLanguageSelector("in-header");
    await expectOpenListReadsInOrder(page);
  });

  test("[LN-O02] The closed list and the hidden copy stay out of the reading order", async ({
    page,
    openLanguageSelector,
  }) => {
    await openLanguageSelector("in-header");
    await expectClosedListUnread(page);
  });

  test("[LN-O02-mobile] The closed mobile list and the hidden copy stay out of the reading order", async ({
    page,
    openLanguageSelector,
  }) => {
    await page.setViewportSize(mobileViewport);
    await openLanguageSelector("in-header");
    await expectClosedListUnread(page);
  });
});
