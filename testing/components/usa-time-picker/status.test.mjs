import { describe } from "vitest";
import { test } from "#components/usa-time-picker/browser.mjs";
import { expectStatusUpdates } from "#components/usa-combo-box/assertions.mjs";

describe("default variant", () => {
  test("[TP-L01] Every query reports all 48 times in the existing status region", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("default");
    await expectStatusUpdates(page, 0, [
      ["1p", "48 results available.", 48],
      ["zz", "48 results available.", 48],
    ]);
  });
});

describe("limits configuration", () => {
  test("[TP-L01] Every query reports all 33 allowed times in the existing status region", async ({
    page,
    openTimePicker,
  }) => {
    await openTimePicker("limits");
    await expectStatusUpdates(page, 0, [
      ["2:45p", "33 results available.", 33],
      ["8a", "33 results available.", 33],
    ]);
  });
});
