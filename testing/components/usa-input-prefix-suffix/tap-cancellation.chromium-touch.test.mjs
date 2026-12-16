import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-input-prefix-suffix/fixture.mjs";
import {
  card,
  input,
  weight,
} from "#components/usa-input-prefix-suffix/fields.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/**
 * A trusted touch press on the middle of `field`, past its affix, that slides
 * off to the page's left edge before release types nothing into the field and
 * focuses nothing.
 */
async function expectTouchPressAndSlideOffTypesNothing(page, field) {
  const element = input(page, field);
  const { after } = await expectTouchReleaseDecides(element, {
    ending: "away",
    offTarget: ".usa-input-group",
    describe: "id",
    target: field.id,
    state: async () => ({
      value: await element.inputValue(),
      focused: await page.evaluate(() => document.activeElement?.id || null),
    }),
  });
  expect(after, "State after the touch slides off").toEqual({
    value: "",
    focused: null,
  });
}

describe("prefix variant", () => {
  test("[PS-T01] A touch press on the field that slides off types nothing", async () => {
    await withDevicePage("prefix", (page) =>
      expectTouchPressAndSlideOffTypesNothing(page, card),
    );
  });
});

describe("suffix variant", () => {
  test("[PS-T01] A touch press on the field that slides off types nothing", async () => {
    await withDevicePage("suffix", (page) =>
      expectTouchPressAndSlideOffTypesNothing(page, weight),
    );
  });
});
