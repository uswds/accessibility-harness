import { describe } from "vitest";
import { test, expect } from "#components/usa-table/browser.mjs";
import { pressAndRelease } from "#support/pointer.mjs";
import { expectTargetSizeMinimum } from "#support/target-size.mjs";
import {
  ascendingRows,
  example,
  expectSortedBy,
  rowOrder,
  sortButtonFor,
  sortButtons,
  sortStates,
  typesTable,
} from "#components/usa-table/assertions.mjs";

/** The types table's row order and sort states. */
const typesState = async (page) => ({
  rows: await rowOrder(typesTable(page)),
  sorts: await sortStates(typesTable(page)),
});

/**
 * Scenario: for each types table column with a known sort order, press the
 * mouse on its sort button, move to the page corner and release; then press
 * and release on the button.
 * Expected: neither the press nor the cancelled release changes the table; a
 * release on the button sorts the rows ascending by that column.
 */
async function expectPressCancels(page) {
  for (const column of Object.keys(ascendingRows)) {
    const button = sortButtonFor(typesTable(page), column);
    await button.scrollIntoViewIfNeeded();
    const before = await typesState(page);
    const pending = async () =>
      expect(
        await typesState(page),
        `Pressing "${column}" must not sort the table`,
      ).toEqual(before);
    await pressAndRelease(page, button, true, pending);
    expect(
      await typesState(page),
      `Releasing off "${column}" must not sort the table`,
    ).toEqual(before);
    await pressAndRelease(page, button, false, pending);
    await expectSortedBy(typesTable(page), column, "ascending");
  }
}

/**
 * Scenario: measure every sort button of the three sortable tables and
 * hit-test its center and area.
 * Expected: the pointer reaches each button at its center, and each holds an
 * uncovered 24 by 24px square.
 */
async function expectSortButtonsLargeEnough(page) {
  const targets = await expectTargetSizeMinimum(sortButtons(example(page)), {
    spacing: false,
  });
  expect(targets, "Targets").toHaveLength(21);
}

describe("sortable variant", () => {
  test("[TB-P01] A sort button sorts only when the mouse is released on it", async ({
    page,
    openTable,
  }) => {
    await openTable("sortable");
    await expectPressCancels(page);
  });

  test("[TB-P02] Each sort button is at least 24px or spaced apart", async ({
    page,
    openTable,
  }) => {
    await openTable("sortable");
    await expectSortButtonsLargeEnough(page);
  });
});
