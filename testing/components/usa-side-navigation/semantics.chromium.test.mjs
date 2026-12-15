import { describe } from "vitest";
import { axProperties } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-side-navigation/browser.mjs";
import {
  layouts,
  linkSelector,
} from "#components/usa-side-navigation/sidenav.mjs";

/**
 * Chromium's accessibility tree, which screen readers read, holds each
 * link's item as a list item at the nesting level the layout shows: 1 for
 * the top list, 2 for a child, 3 for a grandchild.
 */
async function expectTreeLevels(page, variant) {
  for (const [index, { label, level }] of layouts[variant].entries()) {
    const item = (await linkSelector(page, index)).replace(/ > a$/, "");
    expect(
      await axProperties(page, item),
      `The item of link ${index + 1}, "${label}"`,
    ).toMatchObject({ ignored: false, role: "listitem", level });
  }
}

describe("two-levels variant", () => {
  test("[SN-S03] The accessibility tree gives each item its nesting level", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("two-levels");
    await expectTreeLevels(page, "two-levels");
  });
});

describe("three-levels variant", () => {
  test("[SN-S03] The accessibility tree gives each item its nesting level", async ({
    page,
    openSideNavigation,
  }) => {
    await openSideNavigation("three-levels");
    await expectTreeLevels(page, "three-levels");
  });
});
