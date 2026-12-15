import { describe } from "vitest";
import { axProperties, axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-icon-list/browser.mjs";

const itemSelector = (index) =>
  `#icon-list-example .usa-icon-list__item:nth-child(${index})`;

/**
 * Screen readers hear an icon list through the accessibility tree: each of
 * the `count` icons is ignored, and each item exposes the text it shows.
 * Chromium joins a title and its paragraph without a space, so whitespace is
 * left out of the comparison.
 */
async function expectTreeIgnoresIcons(page, count) {
  expect(await page.locator(".usa-icon-list__item").count(), "Item count").toBe(
    count,
  );
  for (let index = 1; index <= count; index += 1) {
    const item = itemSelector(index);
    expect(
      (await axProperties(page, `${item} .usa-icon`)).ignored,
      `Item ${index} icon must be ignored by the accessibility tree`,
    ).toBe(true);
    const shown = await page
      .locator(`${item} .usa-icon-list__content`)
      .innerText();
    const exposed = await axText(page, item);
    expect(
      exposed.replace(/\s+/g, ""),
      `Item ${index} text in the accessibility tree, "${exposed}"`,
    ).toBe(shown.replace(/\s+/g, ""));
  }
}

describe("default variant", () => {
  test("[IL-S03] The accessibility tree ignores every icon and exposes each item's text", async ({
    page,
    openIconList,
  }) => {
    await openIconList("default");
    await expectTreeIgnoresIcons(page, 3);
  });
});

describe("custom-rich variant", () => {
  test("[IL-S03] The accessibility tree ignores every icon and exposes each item's text", async ({
    page,
    openIconList,
  }) => {
    await openIconList("custom-rich");
    await expectTreeIgnoresIcons(page, 3);
  });
});

describe("custom-size variant", () => {
  test("[IL-S03] The accessibility tree ignores every icon and exposes each item's text", async ({
    page,
    openIconList,
  }) => {
    await openIconList("custom-size");
    await expectTreeIgnoresIcons(page, 3);
  });
});

describe("rich variant", () => {
  test("[IL-S03] The accessibility tree ignores every icon and exposes each item's text", async ({
    page,
    openIconList,
  }) => {
    await openIconList("rich");
    await expectTreeIgnoresIcons(page, 3);
  });
});

describe("simple variant", () => {
  test("[IL-S03] The accessibility tree ignores every icon and exposes each item's text", async ({
    page,
    openIconList,
  }) => {
    await openIconList("simple");
    await expectTreeIgnoresIcons(page, 4);
  });
});
