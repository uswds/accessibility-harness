import { describe } from "vitest";
import { test } from "#components/usa-table/browser.mjs";
import { expectNoAxeViolations } from "#support/axe.mjs";
import { narrowViewport } from "#support/layout.mjs";
import { expectKeySortsAscending } from "#components/usa-table/assertions.mjs";

/**
 * Scenario: Tab from the sentinel to the types table's Month sort button and
 * press Enter.
 * Expected: the rows sort by Month, focus stays on the button and axe reports
 * no violations in that state.
 */
async function expectNoAxeViolationsAfterKeyboardSort(page) {
  await expectKeySortsAscending(page, "Enter", "Month");
  await expectNoAxeViolations(page);
}

for (const variant of [
  "default",
  "borderless",
  "striped",
  "sticky-header",
  "scrollable",
  "scrollable-striped",
  "scrollable-compact",
  "scrollable-compact-striped",
  "stacked",
  "stacked-borderless",
  "stacked-header",
  "stacked-header-borderless",
]) {
  describe(`${variant} variant`, () => {
    test("[TB-A01] Axe reports no violations", async ({ page, openTable }) => {
      await openTable(variant);
      await expectNoAxeViolations(page);
    });
  });
}

describe("sortable variant", () => {
  test("[TB-A01] Axe reports no violations", async ({ page, openTable }) => {
    await openTable("sortable");
    await expectNoAxeViolations(page);
  });

  test("[TB-A01] Axe reports no violations after the keyboard sorts a column", async ({
    page,
    openTable,
  }) => {
    await openTable("sortable");
    await expectNoAxeViolationsAfterKeyboardSort(page);
  });
});

describe("consumer stacked page example", () => {
  test("[TB-A01] Axe reports no violations at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-page");
    await expectNoAxeViolations(page);
  });
});

describe("consumer stacked header page example", () => {
  test("[TB-A01] Axe reports no violations at 320px", async ({
    page,
    openTable,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openTable("stacked-header-page");
    await expectNoAxeViolations(page);
  });
});

describe("consumer sortable sticky header example", () => {
  test("[TB-A01] Axe reports no violations", async ({ page, openTable }) => {
    await openTable("sortable-sticky");
    await expectNoAxeViolations(page);
  });
});

describe("consumer sticky links example", () => {
  test("[TB-A01] Axe reports no violations", async ({ page, openTable }) => {
    await openTable("sticky-links");
    await expectNoAxeViolations(page);
  });
});
