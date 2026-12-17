import { describe } from "vitest";
import { test } from "#components/usa-combo-box/browser.mjs";
import { expectStatusUpdates } from "#components/usa-combo-box/assertions.mjs";

const kiwiQueries = [
  ["ki", "1 result available.", 1],
  ["zz", "No results.", 0],
];

describe("default variant", () => {
  test("[CX-L01] Result counts update the existing status region without moving focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("default");
    await expectStatusUpdates(page, 0, kiwiQueries);
  });
});

describe("preset configuration", () => {
  test("[CX-L01] Result counts update the existing status region without moving focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("preset");
    await expectStatusUpdates(page, 0, kiwiQueries);
  });
});

describe("multiple variant", () => {
  test("[CX-L01] Each of the four combo boxes updates its own status region without moving focus", async ({
    page,
    openComboBox,
  }) => {
    for (let index = 0; index < 4; index += 1) {
      await openComboBox("multiple");
      await expectStatusUpdates(page, index, kiwiQueries);
    }
  });
});

describe("custom filter configuration", () => {
  test("[CX-L01] Result counts update the existing status region without moving focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("custom-filter");
    await expectStatusUpdates(page, 0, kiwiQueries);
  });
});

describe("no-filtering configuration", () => {
  test("[CX-L01] Every query reports all 64 results in the existing status region", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("no-filtering");
    await expectStatusUpdates(page, 0, [
      ["oo", "64 results available.", 64],
      ["zz", "64 results available.", 64],
    ]);
  });
});

describe("diacritics configuration", () => {
  test("[CX-L01] An accented query updates the existing status region without moving focus", async ({
    page,
    openComboBox,
  }) => {
    await openComboBox("diacritics");
    await expectStatusUpdates(page, 0, [
      ["aça", "1 result available.", 1],
      ["zz", "No results.", 0],
    ]);
  });
});
