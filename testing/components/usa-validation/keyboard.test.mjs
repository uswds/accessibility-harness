import { describe } from "vitest";
import { test, expect } from "#components/usa-validation/browser.mjs";
import {
  expectNoContextChange,
  observeWindowRequests,
} from "#support/context.mjs";
import {
  activeMatches,
  expectFocus,
  focusedDescription,
  isFocused,
} from "#support/focus.mjs";
import { nextFrames } from "#support/isolation.mjs";
import {
  code,
  comment,
  expectSubmissions,
  fieldLocator,
  itemsFor,
  openPaused,
  statusPause,
  submitButton,
  summaryFor,
  tabToField,
  validationState,
} from "#components/usa-validation/validation.mjs";

const before = "#before-validation";
const after = "#after-validation";
const button = ".usa-form .usa-button";

/** Presses `key` once per selector and expects focus on each in turn. */
async function expectTabStops(page, key, selectors) {
  for (const selector of selectors) {
    await page.keyboard.press(key);
    expect(
      await activeMatches(page, selector),
      `${selector} must have focus after ${key}, not ${await focusedDescription(page)}`,
    ).toBe(true);
  }
}

/**
 * Tab from the control before the form visits the field, the submit button
 * and the control after the form; Shift+Tab walks back out the same way.
 */
async function expectTabOrder(page, field) {
  await page.locator(before).focus();
  await expectTabStops(page, "Tab", [`#${field.id}`, button, after]);
  await expectTabStops(page, "Shift+Tab", [button, `#${field.id}`, before]);
}

/**
 * Scenario: type the value that meets every requirement, Tab to the submit
 * button and press Enter; then hold Space on it and release.
 * Expected: Enter submits the value once; Space submits nothing while held
 * and once on release, and the button keeps focus.
 */
async function expectButtonKeysSubmit(page, field) {
  const entries = [[field.id, field.met]];
  await tabToField(page, field);
  await page.keyboard.type(field.met);
  await page.keyboard.press("Tab");
  expect(
    await isFocused(submitButton(page)),
    "The submit button must have focus after Tab from the field",
  ).toBe(true);
  await page.keyboard.press("Enter");
  await nextFrames(page);
  await expectSubmissions(page, [entries], "Submissions after Enter");
  await page.keyboard.down(" ");
  await nextFrames(page);
  await expectSubmissions(page, [entries], "Submissions while Space is held");
  await page.keyboard.up(" ");
  await nextFrames(page);
  await expectSubmissions(
    page,
    [entries, entries],
    "Submissions after Space is released",
  );
  expect(
    await isFocused(submitButton(page)),
    "The submit button must keep focus after Space",
  ).toBe(true);
}

/**
 * Scenario: type the value that meets every requirement into the code input
 * and press Enter.
 * Expected: the form submits the code once and focus stays in the field.
 */
async function expectEnterSubmitsOnce(page, field) {
  await tabToField(page, field);
  await page.keyboard.type(field.met);
  await page.keyboard.press("Enter");
  await nextFrames(page);
  await expectSubmissions(
    page,
    [[[field.id, field.met]]],
    "Submissions after Enter",
  );
  await expectFocus(page, field.id);
}

/**
 * Scenario: type a line into the comment, press Enter and type another.
 * Expected: Enter starts a new line in the comment and submits nothing, and
 * the requirement list follows the whole value.
 */
async function expectEnterAddsLine(page, field) {
  await tabToField(page, field);
  await page.keyboard.type("x");
  await page.keyboard.press("Enter");
  await page.keyboard.type("y");
  await nextFrames(page);
  expect(await fieldLocator(page, field).inputValue(), "Field value").toBe(
    "x\ny",
  );
  await expectSubmissions(page, [], "Submissions after Enter");
  expect(
    (await validationState(page, field)).items,
    "Items after the second line",
  ).toEqual(itemsFor(field, "x\ny"));
  await expectFocus(page, field.id);
}

/**
 * Scenario: on a paused clock, Tab onto the field and then onto the submit
 * button, running every USWDS timer after each. Call observeWindowRequests
 * before the fixture loads.
 * Expected: receiving focus submits and navigates nothing, opens no window,
 * writes no status and keeps focus where Tab put it.
 */
async function expectFocusChangesNothing(page, field) {
  await page.locator(before).focus();
  await expectNoContextChange(page, async () => {
    await page.keyboard.press("Tab");
    await page.clock.runFor(statusPause);
    await expectFocus(page, field.id);
    await expectSubmissions(page, [], "Submissions after focus on the field");
    await page.keyboard.press("Tab");
    await page.clock.runFor(statusPause);
    expect(
      await isFocused(submitButton(page)),
      "The submit button must keep focus after Tab",
    ).toBe(true);
    await expectSubmissions(page, [], "Submissions after focus on the button");
  });
  expect(
    await validationState(page, field),
    "State after focus moves through the form",
  ).toEqual({ value: "", items: itemsFor(field, ""), status: "" });
}

/**
 * Scenario: on a paused clock, Tab onto the field, type the value that meets
 * every requirement and run every USWDS timer. Call observeWindowRequests
 * before the fixture loads.
 * Expected: the list and the status follow the value, and typing submits and
 * navigates nothing, opens no window and keeps focus in the field.
 */
async function expectTypingChangesNothing(page, field) {
  await tabToField(page, field);
  await expectNoContextChange(page, async () => {
    await page.keyboard.type(field.met);
    await page.clock.runFor(statusPause);
  });
  expect(
    await validationState(page, field),
    "State after typing pauses",
  ).toEqual({
    value: field.met,
    items: itemsFor(field, field.met),
    status: summaryFor(field, field.met),
  });
  await expectSubmissions(page, [], "Submissions after typing");
  await expectFocus(page, field.id);
}

describe("default variant", () => {
  test("[VL-K01] Tab and Shift+Tab move from the field to the button and out of the form", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectTabOrder(page, code);
  });

  test("[VL-K02] Enter and Space on the button each submit the typed value once", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectButtonKeysSubmit(page, code);
  });

  test("[VL-K03] Enter in the field submits the typed value once", async ({
    page,
    openValidation,
  }) => {
    await openValidation("default");
    await expectEnterSubmitsOnce(page, code);
  });

  test("[VL-K05] Focusing the field or the button does not submit, navigate or move focus", async ({
    page,
    openValidation,
  }) => {
    await observeWindowRequests(page);
    await openPaused(page, openValidation, code);
    await expectFocusChangesNothing(page, code);
  });

  test("[VL-K06] Typing in the field updates the list but does not submit, navigate or move focus", async ({
    page,
    openValidation,
  }) => {
    await observeWindowRequests(page);
    await openPaused(page, openValidation, code);
    await expectTypingChangesNothing(page, code);
  });
});

describe("textarea variant", () => {
  test("[VL-K01] Tab and Shift+Tab move from the field to the button and out of the form", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectTabOrder(page, comment);
  });

  test("[VL-K02] Enter and Space on the button each submit the typed value once", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectButtonKeysSubmit(page, comment);
  });

  test("[VL-K04] Enter in the field starts a new line and submits nothing", async ({
    page,
    openValidation,
  }) => {
    await openValidation("textarea");
    await expectEnterAddsLine(page, comment);
  });

  test("[VL-K05] Focusing the field or the button does not submit, navigate or move focus", async ({
    page,
    openValidation,
  }) => {
    await observeWindowRequests(page);
    await openPaused(page, openValidation, comment);
    await expectFocusChangesNothing(page, comment);
  });

  test("[VL-K06] Typing in the field updates the list but does not submit, navigate or move focus", async ({
    page,
    openValidation,
  }) => {
    await observeWindowRequests(page);
    await openPaused(page, openValidation, comment);
    await expectTypingChangesNothing(page, comment);
  });
});
