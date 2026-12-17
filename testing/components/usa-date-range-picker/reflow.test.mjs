import { describe } from "vitest";
import { test, expect } from "#components/usa-date-range-picker/browser.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import { expectFocusMatches } from "#support/focus.mjs";
import { expectCalendarViewFits } from "#components/usa-date-picker/fit.mjs";
import { formatted, openView } from "#components/usa-date-picker/calendar.mjs";
import { expectFieldsFit } from "#components/usa-date-range-picker/fit.mjs";
import {
  end,
  openCalendarByKeyboard,
  start,
} from "#components/usa-date-range-picker/range.mjs";

/**
 * Each calendar view of `picker` opened with the keyboard fits, and `key`
 * then Enter commits `selected`, after which both fields still fit.
 */
async function expectViewsFitWhileChoosing(page, picker, key, selected) {
  await openCalendarByKeyboard(page, picker);
  await expectCalendarViewFits(page, "date");
  for (const view of ["month", "year"]) {
    await openView(page, view, picker.root);
    await expectCalendarViewFits(page, view);
    await page.keyboard.press("Enter");
    await expectFocusMatches(page, picker.focusedDate);
    await expectCalendarViewFits(page, "date");
  }
  await page.keyboard.press(key);
  await page.keyboard.press("Enter");
  await expectFocusMatches(page, picker.input);
  expect(
    await page.locator(picker.input).inputValue(),
    `${picker.side} field value`,
  ).toBe(formatted(selected));
  expect(
    await page.locator(picker.internal).inputValue(),
    `${picker.side} submitted value`,
  ).toBe(selected);
  await expectFieldsFit(page);
}

/**
 * Both fields fit, then the start calendar commits `startDate` with
 * ArrowLeft and the end calendar commits `endDate` with ArrowRight, checking
 * every view of each calendar on the way.
 */
async function expectRangeFitsWhileChoosing(page, startDate, endDate) {
  await expectFieldsFit(page);
  await expectViewsFitWhileChoosing(page, start, "ArrowLeft", startDate);
  await expectViewsFitWhileChoosing(page, end, "ArrowRight", endDate);
}

describe("default variant", () => {
  test("[DR-R01] Both fields and every view of both calendars fit while choosing a range at 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDateRangePicker("default");
    await expectRangeFitsWhileChoosing(page, "2026-06-14", "2026-06-15");
  });

  test("[DR-R02] Text spacing keeps both fields and every calendar view readable while choosing a range at 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDateRangePicker("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectRangeFitsWhileChoosing(page, "2026-06-14", "2026-06-15");
  });
});

describe("default-date variant", () => {
  test("[DR-R01] Both fields and every view of both calendars fit while choosing a range at 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDateRangePicker("default-date");
    await expectRangeFitsWhileChoosing(page, "1995-03-05", "1995-03-16");
  });

  test("[DR-R02] Text spacing keeps both fields and every calendar view readable while choosing a range at 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDateRangePicker("default-date");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectRangeFitsWhileChoosing(page, "1995-03-05", "1995-03-16");
  });
});

describe("restricted-date variant", () => {
  test("[DR-R01] Both fields and every view of both calendars fit while choosing a range at 320px", async ({
    page,
    openDateRangePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDateRangePicker("restricted-date");
    await expectRangeFitsWhileChoosing(page, "1995-03-14", "1995-03-15");
  });
});
