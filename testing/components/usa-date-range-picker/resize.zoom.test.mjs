import { describe, expect, test } from "vitest";
import { startFixtureServer } from "#components/usa-date-range-picker/fixture.mjs";
import { useFixtureServer } from "#support/fixture-server.mjs";
import { activeMatches, tabTo } from "#support/focus.mjs";
import { forRow } from "#support/rows.mjs";
import { resizeFactors } from "#support/zoom/driver.mjs";
import { expectCalendarViewFits } from "#components/usa-date-picker/fit.mjs";
import {
  focusedChoice,
  formatted,
  openCalendar,
  selectionButton,
} from "#components/usa-date-picker/calendar.mjs";
import { expectFieldsFit } from "#components/usa-date-range-picker/fit.mjs";
import {
  expectActualZoom,
  openZoomedDateRangePicker,
} from "#components/usa-date-range-picker/zoom.mjs";
import { end, start } from "#components/usa-date-range-picker/range.mjs";

const server = useFixtureServer(startFixtureServer);

/**
 * The start date ArrowLeft reaches from the date the start calendar opens
 * on, the end date ArrowRight then reaches from the date the end calendar
 * opens on, and an end date typed afterward.
 */
const dates = {
  default: ["2026-06-14", "2026-06-15", "2026-06-30"],
  "default-date": ["1995-03-05", "1995-03-16", "1995-03-31"],
  "restricted-date": ["1995-03-14", "1995-03-15", "1995-03-14"],
};

/**
 * Opens the calendar of `picker` with Space from its toggle, checks every
 * view fits, commits the date `key` reaches with Enter and expects `selected`
 * in the field.
 */
async function chooseAtZoom(page, picker, key, selected) {
  await page.keyboard.press("Space");
  expect(
    await page.locator(picker.openCalendar).count(),
    `Open ${picker.side} calendar count`,
  ).toBe(1);
  expect(await page.locator(openCalendar).count(), "Open calendar count").toBe(
    1,
  );
  await expectCalendarViewFits(page, "date");
  for (const view of ["month", "year"]) {
    await tabTo(page, `${picker.openCalendar} ${selectionButton(view)}`, {
      key: "Shift+Tab",
    });
    await page.keyboard.press("Space");
    expect(
      await activeMatches(page, `${picker.root} ${focusedChoice(view)}`),
      `Focus on the focused ${view} after opening the ${picker.side} ${view} view`,
    ).toBe(true);
    await expectCalendarViewFits(page, view);
    await page.keyboard.press("Enter");
    await expectCalendarViewFits(page, "date");
  }
  expect(
    await activeMatches(page, picker.focusedDate),
    `Focus on the ${picker.side} focused date after the views`,
  ).toBe(true);
  await page.keyboard.press(key);
  expect(
    await page.locator(picker.focusedDate).getAttribute("data-value"),
    `${picker.side} focused date after ${key}`,
  ).toBe(selected);
  await page.keyboard.press("Enter");
  expect(
    await page.locator(openCalendar).count(),
    "Open calendar count after Enter",
  ).toBe(0);
  expect(
    await page.locator(picker.input).inputValue(),
    `${picker.side} field value`,
  ).toBe(formatted(selected));
  expect(
    await page.locator(picker.internal).inputValue(),
    `${picker.side} submitted value`,
  ).toBe(selected);
  expect(
    await activeMatches(page, picker.input),
    `Focus on the ${picker.side} field after Enter`,
  ).toBe(true);
  await expectFieldsFit(page);
}

/**
 * Chooses a start date and then an end date with the keyboard, checking
 * every calendar view fits, then types a new end date into its field.
 */
async function exerciseAtZoom(page, [startDate, endDate, typedEnd]) {
  await expectFieldsFit(page);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, "#before-date-range-picker"),
    "Focus on the sentinel after Tab 1",
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, start.input),
    "Focus on the start field after Tab 2",
  ).toBe(true);
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, start.toggle),
    "Focus on the start toggle after Tab 3",
  ).toBe(true);
  await chooseAtZoom(page, start, "ArrowLeft", startDate);
  await tabTo(page, end.toggle);
  await chooseAtZoom(page, end, "ArrowRight", endDate);
  // The text field is the alternative to the two-dimensional grid.
  await page.keyboard.press("ControlOrMeta+A");
  await page.keyboard.type(formatted(typedEnd));
  await page.keyboard.press("Tab");
  expect(
    await activeMatches(page, end.toggle),
    "Focus on the end toggle after typing",
  ).toBe(true);
  expect(
    await page.locator(end.input).inputValue(),
    "Typed end field value",
  ).toBe(formatted(typedEnd));
  expect(
    await page.locator(end.internal).inputValue(),
    "Typed end submitted value",
  ).toBe(typedEnd);
  expect(
    await page.locator(start.internal).inputValue(),
    "Start submitted value after typing the end date",
  ).toBe(startDate);
  await expectFieldsFit(page);
}

/** Each factor gets a fresh browser profile zoomed to that factor. */
async function expectUsableAtZoom(variant, factors) {
  const { url } = server;
  for (const factor of factors)
    await forRow(`${factor * 100}%`, async () => {
      const zoomed = await openZoomedDateRangePicker(url, {
        variant,
        factor,
      });
      try {
        const current = await expectActualZoom(zoomed, factor);
        if (factor === 4)
          expect(current.width, "Zoomed viewport width").toBe(320);
        await exerciseAtZoom(zoomed.page, dates[variant]);
        await expectActualZoom(zoomed, factor);
      } finally {
        await zoomed.close();
      }
    });
}

describe("default variant opened on June 15, 2026", () => {
  test("[DR-Z01] Both fields and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default", resizeFactors);
  });

  test("[DR-Z02] Both fields and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("default", [4]);
  });
});

describe("default-date variant with a range of March 6 through 15, 1995", () => {
  test("[DR-Z01] Both fields and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("default-date", resizeFactors);
  });

  test("[DR-Z02] Both fields and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("default-date", [4]);
  });
});

describe("restricted-date variant limited to March 6 through 15, 1995", () => {
  test("[DR-Z01] Both fields and calendar views fit and keyboard entry works from 125% to 200% zoom", async () => {
    await expectUsableAtZoom("restricted-date", resizeFactors);
  });

  test("[DR-Z02] Both fields and calendar views fit and keyboard entry works at 400% zoom", async () => {
    await expectUsableAtZoom("restricted-date", [4]);
  });
});
