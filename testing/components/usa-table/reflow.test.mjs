import { describe } from "vitest";
import { test } from "#components/usa-table/browser.mjs";
import { fontsSettled } from "#support/isolation.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectKeySortsAscending,
  stackedCellCount,
  stackedHeaderLabelCount,
} from "#components/usa-table/assertions.mjs";
import {
  expectHeaderTextClearOfButtons,
  expectSortableHeadersFit,
  expectStackedTableFits,
  expectTableFits,
  expectTablesScrollInsideContainers,
} from "#components/usa-table/fit.mjs";

/**
 * Scenario: at 320px, inspect the stacked table.
 * Expected: every cell sits below the one before it at the table's full
 * width, and each cell and its generated column label fit inside the cell and
 * the viewport with no horizontal scrolling.
 */
async function expectStackedTableReflows(page, labels) {
  await expectStackedTableFits(page, { cells: stackedCellCount, labels });
}

/**
 * Scenario: at 320px, apply text spacing to the stacked table.
 * Expected: the cells still stack at the table's full width, and each cell
 * and its generated column label stay unclipped inside the cell and the
 * viewport.
 */
async function expectTextSpacingKeepsStackedTableReadable(page, labels) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectStackedTableFits(page, { cells: stackedCellCount, labels });
}

/**
 * Scenario: apply the criterion's line, paragraph, letter and word spacing to
 * the default table.
 * Expected: the caption, headers and cells are painted, unclipped, clear of
 * each other and inside the viewport.
 */
async function expectTextSpacingKeepsTableReadable(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectTableFits(page, 16);
}

/**
 * Scenario: apply text spacing to the sortable tables, then Tab to the types
 * table's Month button and press Enter.
 * Expected: captions and header text are unclipped and clear of every sort
 * button, and Enter still sorts the rows by month with focus kept on the
 * button, the headers still clear of their buttons.
 */
async function expectTextSpacingKeepsSortingUsable(page) {
  await page.addStyleTag({ content: textSpacingCss() });
  await expectSortableHeadersFit(page);
  await expectKeySortsAscending(page, "Enter", "Month");
  await fontsSettled(page);
  // Tabbing scrolled the containers, so only the button clearance still
  // applies.
  await expectHeaderTextClearOfButtons(page);
}

describe("default variant", () => {
  test("[TB-R02] Text spacing keeps the caption, headers and cells readable", async ({
    page,
    openTable,
  }) => {
    await openTable("default");
    await expectTextSpacingKeepsTableReadable(page);
  });
});

describe("sortable variant", () => {
  test("[TB-R02] Text spacing keeps header text clear of the sort buttons and sorting usable", async ({
    page,
    openTable,
  }) => {
    await openTable("sortable");
    await expectTextSpacingKeepsSortingUsable(page);
  });

  test("[TB-R03] Each table scrolls inside its container and the page does not at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("sortable");
    await expectTablesScrollInsideContainers(page, 3);
    await expectHeaderTextClearOfButtons(page);
  });
});

describe("scrollable variant", () => {
  test("[TB-R03] The table scrolls inside its container and the page does not at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("scrollable");
    await expectTablesScrollInsideContainers(page, 1);
  });
});

describe("consumer stacked page example", () => {
  test("[TB-R01] Stacked cells and their labels fit in one column at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-page");
    await expectStackedTableReflows(page, stackedCellCount);
  });

  test("[TB-R02] Text spacing keeps stacked cells and their labels readable at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-page");
    await expectTextSpacingKeepsStackedTableReadable(page, stackedCellCount);
  });
});

describe("consumer stacked header page example", () => {
  test("[TB-R01] Stacked cells and their labels fit in one column at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-header-page");
    await expectStackedTableReflows(page, stackedHeaderLabelCount);
  });

  test("[TB-R02] Text spacing keeps stacked cells and their labels readable at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-header-page");
    await expectTextSpacingKeepsStackedTableReadable(
      page,
      stackedHeaderLabelCount,
    );
  });
});
