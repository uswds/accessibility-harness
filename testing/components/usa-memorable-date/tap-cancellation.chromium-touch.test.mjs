import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-memorable-date/fixture.mjs";
import {
  day,
  emptyValues,
  month,
  values,
  year,
} from "#components/usa-memorable-date/date.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies separate
 * trusted touch phases here. This is device emulation, not physical hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** The id of the focused element, if any, and the value of every field. */
const fieldState = async (page) => ({
  focused: await page.evaluate(() => document.activeElement?.id || null),
  values: await values(page),
});

/**
 * A touch press on `field`'s label that ends with `ending` moves no focus
 * while the finger is down. Release inside the label focuses the field
 * without entering anything; sliding off before release moves no focus and
 * enters nothing.
 */
async function expectTouchOnLabel(field, ending) {
  await withDevicePage("default", async (page) => {
    const { before } = await expectTouchReleaseDecides(
      page.locator(`label[for="${field.id}"]`),
      {
        ending,
        offTarget: "label",
        within: "label",
        describe: "for",
        target: field.id,
        state: fieldState,
        released: { focused: field.id, values: emptyValues },
      },
    );
    expect(before, "State before the touch").toEqual({
      focused: null,
      values: emptyValues,
    });
  });
}

describe("default variant", () => {
  test("[MM-T01] A touch press on the Month label moves no focus and release inside focuses the field", async () => {
    await expectTouchOnLabel(month, "release");
  });

  test("[MM-T01] Moving off the Month label before release moves no focus", async () => {
    await expectTouchOnLabel(month, "away");
  });

  test("[MM-T01] A touch press on the Day label moves no focus and release inside focuses the field", async () => {
    await expectTouchOnLabel(day, "release");
  });

  test("[MM-T01] Moving off the Day label before release moves no focus", async () => {
    await expectTouchOnLabel(day, "away");
  });

  test("[MM-T01] A touch press on the Year label moves no focus and release inside focuses the field", async () => {
    await expectTouchOnLabel(year, "release");
  });

  test("[MM-T01] Moving off the Year label before release moves no focus", async () => {
    await expectTouchOnLabel(year, "away");
  });
});
