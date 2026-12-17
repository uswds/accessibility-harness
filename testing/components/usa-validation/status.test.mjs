import { describe } from "vitest";
import { test, expect } from "#components/usa-validation/browser.mjs";
import { expectFocus, isFocused } from "#support/focus.mjs";
import {
  code,
  comment,
  itemsFor,
  openPaused,
  recordStatusWrites,
  statusPause,
  statusWrites,
  submitButton,
  summaryFor,
  tabToField,
  validationState,
} from "#components/usa-validation/validation.mjs";

/** Keys typed 100 ms apart, ending with every requirement met. */
const typing = { [code.id]: ["a", "A", "1"], [comment.id]: [" ", "x", "y"] };

/**
 * How long L03 runs the clock after Tab: twice the summary pause, so a write
 * that leaving the field schedules has fired.
 */
const afterLeaving = 2 * statusPause;

/**
 * Scenario: on a paused clock, Tab onto the field and type the first character
 * of the value that meets every requirement.
 * Expected: the requirement items change at once, the screen-reader summary
 * stays empty for 999 ms and reads every requirement's status at 1000 ms,
 * and focus stays in the field.
 */
async function expectListThenStatus(page, field) {
  await tabToField(page, field);
  const key = field.met[0];
  await page.keyboard.press(key);
  expect(await validationState(page, field), "State after one key").toEqual({
    value: key,
    items: itemsFor(field, key),
    status: "",
  });
  await page.clock.runFor(statusPause - 1);
  expect(
    (await validationState(page, field)).status,
    "Status 999 ms after the key",
  ).toBe("");
  await page.clock.runFor(1);
  expect(
    (await validationState(page, field)).status,
    "Status 1000 ms after the key",
  ).toBe(summaryFor(field, key));
  await expectFocus(page, field.id);
}

/**
 * Scenario: on a paused clock, Tab onto the field and type three keys 100 ms
 * apart, recording every write to the screen-reader summary.
 * Expected: nothing is written until typing has paused for 1000 ms, then the
 * summary is written once with the final status, so no outdated or repeated
 * status is announced.
 */
async function expectOneSummaryAfterTyping(page, field) {
  await tabToField(page, field);
  await recordStatusWrites(page, field);
  const keys = typing[field.id];
  for (const key of keys) {
    await page.keyboard.press(key);
    await page.clock.runFor(100);
  }
  await page.clock.runFor(statusPause - 101);
  expect(
    await statusWrites(page),
    "Status writes until typing has paused for 1000 ms",
  ).toEqual([]);
  await page.clock.runFor(1);
  expect(
    await statusWrites(page),
    "Status writes once typing has paused for 1000 ms",
  ).toEqual([summaryFor(field, keys.join(""))]);
  await expectFocus(page, field.id);
}

/**
 * Scenario: on a paused clock, type the value that meets every requirement,
 * let the summary settle, then record every write to it while pressing Tab
 * and running the clock for 2000 ms.
 * Expected: focus moves to the submit button, and the summary is written at
 * most once more, with the same final status.
 */
async function expectStatusOnceAfterLeaving(page, field) {
  const summary = summaryFor(field, field.met);
  await tabToField(page, field);
  await page.keyboard.type(field.met);
  await page.clock.runFor(statusPause);
  expect((await validationState(page, field)).status, "Status before Tab").toBe(
    summary,
  );
  await recordStatusWrites(page, field);
  await page.keyboard.press("Tab");
  expect(
    await isFocused(submitButton(page)),
    "The submit button must have focus after Tab from the field",
  ).toBe(true);
  await page.clock.runFor(afterLeaving);
  const writes = await statusWrites(page);
  expect(
    writes.filter((write) => write !== summary),
    "Status writes with another text after Tab",
  ).toEqual([]);
  expect(writes.length, "Status writes after Tab").toBeLessThanOrEqual(1);
}

describe("default variant", () => {
  test("[VL-L01] One key updates the requirement list at once and the status 1000 ms later, keeping focus", async ({
    page,
    openValidation,
  }) => {
    await openPaused(page, openValidation, code);
    await expectListThenStatus(page, code);
  });

  /**
   * Scenario: type "a", "A" and "1" 100 ms apart into the code field on a
   * paused clock.
   * Expected: no summary is written until 1000 ms after the last key, then
   * one summary with both requirements complete.
   */
  test(
    "[VL-L02] Typing several keys writes the status once, after typing pauses",
    { tags: ["VL-STATUS-REPEATED"] },
    async ({ page, openValidation }) => {
      await openPaused(page, openValidation, code);
      await expectOneSummaryAfterTyping(page, code);
    },
  );

  /**
   * Scenario: type "A1" into the code field on a paused clock, let the
   * summary settle, press Tab and run the clock for 2000 ms.
   * Expected: focus moves to the submit button and the summary is written at
   * most once more, with both requirements complete.
   */
  test(
    "[VL-L03] Tab from the field rewrites the status at most once and moves focus to the button",
    { tags: ["VL-STATUS-REPEATED"] },
    async ({ page, openValidation }) => {
      await openPaused(page, openValidation, code);
      await expectStatusOnceAfterLeaving(page, code);
    },
  );
});

describe("textarea variant", () => {
  test("[VL-L01] One key updates the requirement list at once and the status 1000 ms later, keeping focus", async ({
    page,
    openValidation,
  }) => {
    await openPaused(page, openValidation, comment);
    await expectListThenStatus(page, comment);
  });

  /**
   * Scenario: type a space, "x" and "y" 100 ms apart into the comment field
   * on a paused clock.
   * Expected: no summary is written until 1000 ms after the last key, then
   * one summary with the requirement complete.
   */
  test(
    "[VL-L02] Typing several keys writes the status once, after typing pauses",
    { tags: ["VL-STATUS-REPEATED"] },
    async ({ page, openValidation }) => {
      await openPaused(page, openValidation, comment);
      await expectOneSummaryAfterTyping(page, comment);
    },
  );

  test("[VL-L03] Tab from the field rewrites the status at most once and moves focus to the button", async ({
    page,
    openValidation,
  }) => {
    await openPaused(page, openValidation, comment);
    await expectStatusOnceAfterLeaving(page, comment);
  });
});
