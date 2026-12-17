import { describe, expect, test } from "vitest";
import {
  expectTouchReleaseDecides,
  useDeviceBrowser,
} from "#support/touch.mjs";
import { startFixtureServer } from "#components/usa-text-input/fixture.mjs";
import { input, textarea } from "#components/usa-text-input/fields.mjs";

/**
 * Playwright's touchscreen API exposes tap only. Chromium CDP supplies
 * separate trusted touch phases here. This is device emulation, not physical
 * hardware.
 */
const withDevicePage = useDeviceBrowser({ startFixtureServer });

/** The id of the focused element, if any, and the values of both fields. */
const fieldState = (page) =>
  page.evaluate(
    (ids) => ({
      focused: document.activeElement?.id || null,
      values: ids.map((id) => document.getElementById(id).value),
    }),
    [input.id, textarea.id],
  );

/**
 * A touch press on `field`, or on its label when `target` is "label", that
 * ends with `ending` moves no focus while the finger is down. Release inside
 * the field focuses it without typing anything; sliding off before release
 * moves no focus and types nothing.
 */
async function expectTouchOnField(field, target, ending) {
  await withDevicePage("default", async (page) => {
    const selector =
      target === "label" ? `label[for="${field.id}"]` : `#${field.id}`;
    const { before } = await expectTouchReleaseDecides(page.locator(selector), {
      ending,
      offTarget: selector,
      within: target === "label" ? "label" : undefined,
      describe: target === "label" ? "for" : "id",
      target: field.id,
      state: fieldState,
      released: { focused: field.id, values: ["", ""] },
    });
    expect(before, "State before the touch").toEqual({
      focused: null,
      values: ["", ""],
    });
  });
}

describe("default variant", () => {
  test("[TI-T01] A touch press on the input moves no focus and release inside focuses it", async () => {
    await expectTouchOnField(input, "field", "release");
  });

  test("[TI-T01] A touch press on the input that slides off changes nothing", async () => {
    await expectTouchOnField(input, "field", "away");
  });

  test("[TI-T01] A touch press on the input label that slides off changes nothing", async () => {
    await expectTouchOnField(input, "label", "away");
  });

  test("[TI-T01] A touch press on the textarea moves no focus and release inside focuses it", async () => {
    await expectTouchOnField(textarea, "field", "release");
  });

  test("[TI-T01] A touch press on the textarea that slides off changes nothing", async () => {
    await expectTouchOnField(textarea, "field", "away");
  });

  test("[TI-T01] A touch press on the textarea label that slides off changes nothing", async () => {
    await expectTouchOnField(textarea, "label", "away");
  });
});
