import { describe } from "vitest";
import { axProperties, axText } from "#support/accessibility-tree.mjs";
import { test, expect } from "#components/usa-table/browser.mjs";
import {
  announcementRegion,
  expectAnnouncementNames,
  expectSortedBy,
  sortButtonFor,
  typesTable,
} from "#components/usa-table/assertions.mjs";

/**
 * Screen readers hear the sort through the accessibility tree, not the DOM:
 * the types table's region is exposed, polite and carries the announcement
 * for `column` in `direction` order.
 */
async function expectAnnouncementExposed(page, column, direction) {
  const region = announcementRegion(1);
  expect(
    await axProperties(page, region),
    "Types table announcement region in the accessibility tree",
  ).toMatchObject({ ignored: false, live: "polite" });
  expectAnnouncementNames(await axText(page, region), 1, column, direction);
}

async function expectSortsExposed(page) {
  for (const direction of ["ascending", "descending"]) {
    await sortButtonFor(typesTable(page), "Percent").click();
    await expectSortedBy(typesTable(page), "Percent", direction);
    await expectAnnouncementExposed(page, "Percent", direction);
  }
}

describe("sortable variant", () => {
  test("[TB-L02] The accessibility tree exposes each sort announcement in a polite region", async ({
    page,
    openTable,
  }) => {
    await openTable("sortable");
    await expectSortsExposed(page);
  });
});
