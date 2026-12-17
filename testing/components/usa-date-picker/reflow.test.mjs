import { describe } from "vitest";
import { test, expect } from "#components/usa-date-picker/browser.mjs";
import { expectFocusMatches, tabTo } from "#support/focus.mjs";
import { narrowViewport, textSpacingCss } from "#support/layout.mjs";
import {
  expectCalendarViewFits,
  expectFieldContentFits,
} from "#components/usa-date-picker/fit.mjs";
import {
  focusedChoice,
  focusedDate,
  formatted,
  input,
  internal,
  openByKeyboard,
  selectionButton,
} from "#components/usa-date-picker/calendar.mjs";

/**
 * The field fits, each calendar view opened with the keyboard fits, and
 * ArrowLeft then Enter commits `selected`, after which the field still fits.
 */
async function expectViewsFitWhileChoosing(page, selected) {
  await expectFieldContentFits(page);
  await openByKeyboard(page);
  await expectCalendarViewFits(page, "date");
  for (const view of ["month", "year"]) {
    await tabTo(page, selectionButton(view), { key: "Shift+Tab" });
    await page.keyboard.press("Enter");
    await expectFocusMatches(page, focusedChoice(view));
    await expectCalendarViewFits(page, view);
    await page.keyboard.press("Enter");
    await expectFocusMatches(page, focusedDate);
    await expectCalendarViewFits(page, "date");
  }
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expectFocusMatches(page, input);
  expect(await page.locator(input).inputValue(), "Field value").toBe(
    formatted(selected),
  );
  expect(await page.locator(internal).inputValue(), "Submitted value").toBe(
    selected,
  );
  await expectFieldContentFits(page);
}

describe("default variant", () => {
  test("[DP-R01] The field and every calendar view fit while choosing a date at 320px", async ({
    page,
    openDatePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDatePicker("default");
    await expectViewsFitWhileChoosing(page, "2026-06-14");
  });

  test("[DP-R02] Text spacing keeps the field and every calendar view readable while choosing a date at 320px", async ({
    page,
    openDatePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDatePicker("default");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectViewsFitWhileChoosing(page, "2026-06-14");
  });
});

describe("default-date variant", () => {
  test("[DP-R01] The field and every calendar view fit while choosing a date at 320px", async ({
    page,
    openDatePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDatePicker("default-date");
    await expectViewsFitWhileChoosing(page, "1995-03-05");
  });

  test("[DP-R02] Text spacing keeps the field and every calendar view readable while choosing a date at 320px", async ({
    page,
    openDatePicker,
  }) => {
    await page.setViewportSize(narrowViewport);
    await openDatePicker("default-date");
    await page.addStyleTag({ content: textSpacingCss() });
    await expectViewsFitWhileChoosing(page, "1995-03-05");
  });
});
