import { describe } from "vitest";
import { axProperties } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-collection/browser.mjs";
import { layouts } from "#components/usa-collection/collection.mjs";

/**
 * Chromium's accessibility tree, which screen readers read, keeps the list
 * role on the collection and the list item role on each item, though the
 * items show no list markers, and holds each title in a level 3 heading.
 */
async function expectListKept(page, variant) {
  expect(
    await axProperties(page, ".usa-collection"),
    "The collection",
  ).toMatchObject({ ignored: false, role: "list" });
  for (const [index, { title }] of layouts[variant].entries()) {
    const item = `.usa-collection > .usa-collection__item:nth-child(${index + 1})`;
    expect(
      await axProperties(page, item),
      `The item of "${title}"`,
    ).toMatchObject({ ignored: false, role: "listitem" });
    expect(
      await axProperties(page, `${item} .usa-collection__heading`),
      `The heading of "${title}"`,
    ).toMatchObject({ ignored: false, role: "heading", level: 3 });
  }
}

for (const shownVariant of ["default", "fancy-date", "media", "only-headers"]) {
  describe(`${shownVariant} variant`, () => {
    test("[CL-S02] The accessibility tree keeps the list and list item roles on the unmarked items", async ({
      page,
      openCollection,
    }) => {
      await openCollection(shownVariant);
      await expectListKept(page, shownVariant);
    });
  });
}
