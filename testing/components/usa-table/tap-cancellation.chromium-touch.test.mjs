import { describe, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-table/fixture.mjs";
import {
  ascendingRows,
  rowOrder,
  sortButtonFor,
  sortStates,
  typesColumns,
  typesTable,
} from "#components/usa-table/assertions.mjs";

/**
 * Playwright's touchscreen exposes tap only. Chromium CDP supplies separate
 * trusted touch phases. Pixel 7 emulation is not physical-device evidence.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** The types table's row order and sort states. */
const typesState = async (page) => ({
  rows: await rowOrder(typesTable(page)),
  sorts: await sortStates(typesTable(page)),
});

/**
 * Scenario: a trusted Chromium touch on the types table's Month sort button
 * in the sortable story, released on it or moved outside the table first.
 * Expected: the press changes nothing; release on the button sorts the rows
 * ascending by Month, with only Month's header sorted; release after moving
 * off leaves the rows and sort states as they were.
 */
async function expectReleaseDecides(ending) {
  await withDevicePage("sortable", async (page) => {
    await expectTouchReleaseDecides(sortButtonFor(typesTable(page), "Month"), {
      ending,
      offTarget: ".usa-table",
      within: ".usa-table__header__button",
      describe: (element) => element.closest("th").textContent.trim(),
      target: "Month",
      state: typesState,
      released: {
        rows: ascendingRows.Month,
        sorts: typesColumns.map((column) => ({
          column,
          sort: column === "Month" ? "ascending" : null,
        })),
      },
    });
  });
}

describe("sortable variant", () => {
  test("[TB-T02] A touch press sorts nothing until release on the sort button", async () => {
    await expectReleaseDecides("release");
  });

  test("[TB-T02] Moving outside before release cancels the sort", async () => {
    await expectReleaseDecides("away");
  });
});
